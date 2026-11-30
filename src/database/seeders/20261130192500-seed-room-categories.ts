import { QueryInterface, QueryTypes } from "sequelize";

const ROOM_TYPES = ["SINGLE", "DOUBLE", "FAMILY", "DELUXE", "SUITE"];

export default {
  async up(queryInterface: QueryInterface) {
    const hotels = await queryInterface.sequelize.query<{ id: number; price: string }>(`SELECT id, price FROM hotels`, {
      type: QueryTypes.SELECT,
    });
    const now = new Date();

    const roomCategories = hotels.map((hotel, index) => ({
      hotel_id: hotel.id,
      price: Math.max(1, Math.round(Number(hotel.price))),
      room_type: ROOM_TYPES[index % ROOM_TYPES.length],
      room_count: 3 + (index % 8),
      created_at: now,
      updated_at: now,
    }));

    await queryInterface.bulkInsert("room_categories", roomCategories);
  },

  async down(queryInterface: QueryInterface) {
    await queryInterface.bulkDelete("rooms", {});
    await queryInterface.bulkDelete("room_categories", {});
  },
};
