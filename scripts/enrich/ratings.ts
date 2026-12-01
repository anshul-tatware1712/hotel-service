import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import { QueryTypes } from "@sequelize/core";
import type { Sequelize } from "@sequelize/core";
import { unwrapNumber } from "./fees.js";

type ExtendedNumber = Parameters<typeof unwrapNumber>[0];

export interface Listing {
  images?: { picture_url?: string };
  number_of_reviews?: ExtendedNumber;
  review_scores?: { review_scores_rating?: ExtendedNumber };
  reviews?: Array<{ date?: { $date?: { $numberLong?: string } | string }; reviewer_name?: string; comments?: string }>;
}

interface Reviewed {
  id: number;
  score: number;
  reviews: number;
}

// Listings with few reviews are pulled towards the dataset average, as in a Bayesian average.
const PRIOR_REVIEWS = 10;

export function shrinkRating(score: number, reviews: number, average: number): number {
  const weighted = (reviews * score + PRIOR_REVIEWS * average) / (reviews + PRIOR_REVIEWS);
  return Math.round(weighted * 10) / 10;
}

export async function loadHotelIdsByImage(sequelize: Sequelize): Promise<Map<string, number>> {
  const rows = await sequelize.query<{ id: number; imageUrl: string }>(`SELECT id, imageUrl FROM hotels WHERE imageUrl IS NOT NULL`, {
    type: QueryTypes.SELECT,
  });
  return new Map(rows.map((row) => [row.imageUrl, row.id]));
}

export async function* readListings(datasetPath: string): AsyncGenerator<Listing> {
  const lines = createInterface({ input: createReadStream(datasetPath), crlfDelay: Infinity });
  for await (const line of lines) {
    if (line.trim()) yield JSON.parse(line) as Listing;
  }
}

async function readReviewed(sequelize: Sequelize, datasetPath: string): Promise<{ reviewed: Reviewed[]; unrated: number[] }> {
  const idsByImage = await loadHotelIdsByImage(sequelize);
  const reviewed: Reviewed[] = [];
  const unrated: number[] = [];

  for await (const listing of readListings(datasetPath)) {
    const id = idsByImage.get(listing.images?.picture_url ?? "");
    if (id === undefined) continue;
    const percent = unwrapNumber(listing.review_scores?.review_scores_rating);
    const reviews = unwrapNumber(listing.number_of_reviews) ?? 0;
    if (percent === null || reviews < 1) unrated.push(id);
    else reviewed.push({ id, score: percent / 10, reviews });
  }
  return { reviewed, unrated };
}

export async function backfillRatings(sequelize: Sequelize, datasetPath: string): Promise<number> {
  const { reviewed, unrated } = await readReviewed(sequelize, datasetPath);
  if (reviewed.length === 0) return 0;
  const average = reviewed.reduce((sum, hotel) => sum + hotel.score, 0) / reviewed.length;

  for (const hotel of reviewed) {
    await sequelize.query(`UPDATE hotels SET rating = :rating, reviewCount = :reviews WHERE id = :id`, {
      replacements: { id: hotel.id, reviews: hotel.reviews, rating: shrinkRating(hotel.score, hotel.reviews, average) },
    });
  }
  for (const id of unrated) {
    await sequelize.query(`UPDATE hotels SET rating = NULL, reviewCount = 0 WHERE id = :id`, { replacements: { id } });
  }
  return reviewed.length;
}
