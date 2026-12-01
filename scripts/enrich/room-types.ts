import { QueryTypes } from "@sequelize/core";
import type { Sequelize } from "@sequelize/core";
import { NEW_CATEGORY_ROOM_COUNT, missingTypes, tierPrice } from "./room-tiers.js";
import type { RoomTypeName } from "./room-tiers.js";

interface HotelRow {
  id: number;
  price: string | null;
}

interface CategoryRow {
  id: number;
  hotelId: number;
  roomType: RoomTypeName;
  price: number;
}

function groupByHotel(categories: CategoryRow[]): Map<number, CategoryRow[]> {
  const groups = new Map<number, CategoryRow[]>();
  for (const category of categories) {
    groups.set(category.hotelId, [...(groups.get(category.hotelId) ?? []), category]);
  }
  return groups;
}

async function reprice(sequelize: Sequelize, category: CategoryRow, base: number): Promise<void> {
  const price = tierPrice(base, category.roomType);
  await sequelize.query(`UPDATE room_categories SET price = :price WHERE id = :id`, {
    replacements: { price, id: category.id },
  });
  await sequelize.query(`UPDATE rooms SET price = :price WHERE room_category_id = :id AND booking_id IS NULL`, {
    replacements: { price, id: category.id },
  });
}

async function addCategory(sequelize: Sequelize, hotelId: number, type: RoomTypeName, base: number): Promise<void> {
  await sequelize.query(
    `INSERT INTO room_categories (hotel_id, room_type, price, room_count) VALUES (:hotelId, :type, :price, :count)`,
    { replacements: { hotelId, type, price: tierPrice(base, type), count: NEW_CATEGORY_ROOM_COUNT } },
  );
}

export async function enrichRoomTypes(sequelize: Sequelize): Promise<number> {
  const hotels = await sequelize.query<HotelRow>(`SELECT id, price FROM hotels WHERE deletedAt IS NULL`, {
    type: QueryTypes.SELECT,
  });
  const categories = await sequelize.query<CategoryRow>(
    `SELECT id, hotel_id AS hotelId, room_type AS roomType, price FROM room_categories WHERE deleted_at IS NULL`,
    { type: QueryTypes.SELECT },
  );
  const byHotel = groupByHotel(categories);
  let added = 0;

  for (const hotel of hotels) {
    const existing = byHotel.get(hotel.id) ?? [];
    const base = Number(hotel.price ?? existing[0]?.price ?? 0);
    if (base <= 0) continue;
    for (const category of existing) await reprice(sequelize, category, base);
    for (const type of missingTypes(existing.map((category) => category.roomType))) {
      await addCategory(sequelize, hotel.id, type, base);
      added += 1;
    }
  }
  return added;
}
