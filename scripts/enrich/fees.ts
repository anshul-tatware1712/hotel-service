import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import { QueryTypes } from "@sequelize/core";
import type { Sequelize } from "@sequelize/core";

type ExtendedNumber = number | string | { $numberInt?: string; $numberDecimal?: string } | undefined;

interface Listing {
  images?: { picture_url?: string };
  extra_people?: ExtendedNumber;
  guests_included?: ExtendedNumber;
  cleaning_fee?: ExtendedNumber;
  accommodates?: ExtendedNumber;
}

export function unwrapNumber(value: ExtendedNumber): number | null {
  if (value === undefined || value === null) return null;
  if (typeof value === "object") return unwrapNumber(value.$numberInt ?? value.$numberDecimal);
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

async function loadHotelIdsByImage(sequelize: Sequelize): Promise<Map<string, number>> {
  const rows = await sequelize.query<{ id: number; imageUrl: string }>(
    `SELECT id, imageUrl FROM hotels WHERE imageUrl IS NOT NULL`,
    { type: QueryTypes.SELECT },
  );
  return new Map(rows.map((row) => [row.imageUrl, row.id]));
}

async function updateFees(sequelize: Sequelize, id: number, listing: Listing): Promise<void> {
  await sequelize.query(
    `UPDATE hotels SET cleaningFee = :cleaning, extraPersonFee = :extra, guestsIncluded = :included, maxGuests = :max WHERE id = :id`,
    {
      replacements: {
        id,
        cleaning: unwrapNumber(listing.cleaning_fee) ?? 0,
        extra: unwrapNumber(listing.extra_people) ?? 0,
        included: unwrapNumber(listing.guests_included) ?? 1,
        max: unwrapNumber(listing.accommodates),
      },
    },
  );
}

export async function backfillFees(sequelize: Sequelize, datasetPath: string): Promise<number> {
  const idsByImage = await loadHotelIdsByImage(sequelize);
  const lines = createInterface({ input: createReadStream(datasetPath), crlfDelay: Infinity });
  let updated = 0;

  for await (const line of lines) {
    if (!line.trim()) continue;
    const listing = JSON.parse(line) as Listing;
    const id = idsByImage.get(listing.images?.picture_url ?? "");
    if (id === undefined) continue;
    await updateFees(sequelize, id, listing);
    updated += 1;
  }
  return updated;
}
