import { QueryInterface, QueryTypes, Transaction } from "sequelize";
import { readFileSync } from "fs";
import path from "path";

// Reads back ids of the rows just inserted, in insertion order (ascending auto-increment id).
async function lastInsertedIds(queryInterface: QueryInterface, table: string, count: number, transaction: Transaction): Promise<number[]> {
  const rows = await queryInterface.sequelize.query<{ id: number }>(`SELECT id FROM ${table} ORDER BY id DESC LIMIT ${count}`, {
    type: QueryTypes.SELECT,
    transaction,
  });
  return rows.map((row) => row.id).reverse();
}

export default {
  async up(queryInterface: QueryInterface) {
    const dataPath = path.resolve(__dirname, "data/hotels-seed.json");
    const hotels: Array<Record<string, unknown> & { amenities: string[] }> = JSON.parse(readFileSync(dataPath, "utf-8"));
    const now = new Date();

    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.bulkInsert(
        "hotels",
        hotels.map(({ amenities, ...hotel }) => ({
          ...hotel,
          createdAt: now,
          updatedAt: now,
        })),
        { transaction },
      );
      const hotelIds = await lastInsertedIds(queryInterface, "hotels", hotels.length, transaction);

      const amenityNames = [...new Set(hotels.flatMap((hotel) => hotel.amenities))];
      await queryInterface.bulkInsert(
        "amenities",
        amenityNames.map((name) => ({ name, createdAt: now, updatedAt: now })),
        { transaction },
      );
      const amenityIds = await lastInsertedIds(queryInterface, "amenities", amenityNames.length, transaction);
      const amenityIdByName = new Map(amenityNames.map((name, index) => [name, amenityIds[index]]));

      const hotelAmenityRows = hotels.flatMap((hotel, index) =>
        [...new Set(hotel.amenities)].map((name) => ({
          hotelId: hotelIds[index],
          amenityId: amenityIdByName.get(name),
          createdAt: now,
          updatedAt: now,
        })),
      );
      await queryInterface.bulkInsert("hotel_amenities", hotelAmenityRows, { transaction });
    });
  },

  async down(queryInterface: QueryInterface) {
    await queryInterface.bulkDelete("hotel_amenities", {});
    await queryInterface.bulkDelete("amenities", {});
    await queryInterface.bulkDelete("hotels", {});
  },
};
