import type { Sequelize } from "@sequelize/core";
import { loadHotelIdsByImage, readListings } from "./ratings.js";
import type { Listing } from "./ratings.js";

const REVIEWS_PER_HOTEL = 20;

function reviewDate(review: NonNullable<Listing["reviews"]>[number]): Date | null {
  const raw = review.date?.$date;
  const millis = Number(typeof raw === "object" ? raw.$numberLong : raw);
  return Number.isFinite(millis) ? new Date(millis) : null;
}

// Replaces stored reviews with the most recent ones from the dataset; safe to re-run.
export async function backfillReviews(sequelize: Sequelize, datasetPath: string): Promise<number> {
  const idsByImage = await loadHotelIdsByImage(sequelize);
  await sequelize.query(`DELETE FROM reviews`);
  let inserted = 0;

  for await (const listing of readListings(datasetPath)) {
    const hotelId = idsByImage.get(listing.images?.picture_url ?? "");
    if (hotelId === undefined) continue;

    const rows = (listing.reviews ?? [])
      .map((review) => ({
        hotelId,
        reviewerName: review.reviewer_name?.trim() ?? "",
        comment: review.comments?.trim() ?? "",
        reviewedAt: reviewDate(review),
      }))
      .filter((row) => row.reviewerName && row.comment && row.reviewedAt)
      .sort((a, b) => b.reviewedAt!.getTime() - a.reviewedAt!.getTime())
      .slice(0, REVIEWS_PER_HOTEL);
    if (rows.length === 0) continue;

    const values = rows.map(() => "(?, ?, ?, ?)").join(", ");
    await sequelize.query(`INSERT INTO reviews (hotelId, reviewerName, comment, reviewedAt) VALUES ${values}`, {
      replacements: rows.flatMap((row) => [row.hotelId, row.reviewerName, row.comment, row.reviewedAt]),
    });
    inserted += rows.length;
  }
  return inserted;
}
