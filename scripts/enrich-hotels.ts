import { resolve } from "node:path";
import { sequelize } from "#config/database.config.js";
import { extendRoomAvailabilityService } from "#service/room.service.js";
import { backfillFees } from "./enrich/fees.js";
import { backfillRatings } from "./enrich/ratings.js";
import { backfillReviews } from "./enrich/reviews.js";
import { enrichRoomTypes } from "./enrich/room-types.js";

const DEFAULT_DATASET = resolve(process.cwd(), "../listingsAndReviews.json");

async function main(): Promise<void> {
  const datasetPath = process.argv[2] ?? DEFAULT_DATASET;
  const feeRows = await backfillFees(sequelize, datasetPath);
  process.stdout.write(`Backfilled stay fees for ${feeRows} hotels\n`);

  const rated = await backfillRatings(sequelize, datasetPath);
  process.stdout.write(`Recomputed ratings for ${rated} hotels\n`);

  const reviews = await backfillReviews(sequelize, datasetPath);
  process.stdout.write(`Stored ${reviews} guest reviews\n`);

  const categories = await enrichRoomTypes(sequelize);
  process.stdout.write(`Added ${categories} room categories\n`);

  await extendRoomAvailabilityService();
  process.stdout.write("Availability window extended\n");
  await sequelize.close();
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.stack : String(error)}\n`);
  process.exit(1);
});
