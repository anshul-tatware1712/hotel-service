import { Room } from "#database/models/room.js";
import type { Transaction } from "@sequelize/core";
import { BaseRepository } from "./base.repository.js";

export class RoomRepository extends BaseRepository<Room> {
  constructor() {
    super(Room);
  }

  async findLatestAvailabilityDate(roomCategoryId: number): Promise<Date | null> {
    const latestRoom = await this.model.findOne({
      where: { roomCategoryId },
      order: [["dateOfAvailability", "DESC"]],
    });
    return latestRoom?.dateOfAvailability ?? null;
  }

  async findAndLockAvailableRoom(roomCategoryId: number, date: Date, transaction: Transaction): Promise<Room | null> {
    return this.model.findOne({
      where: { roomCategoryId, dateOfAvailability: date, bookingId: null },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
  }

  async assignBooking(room: Room, bookingId: number, transaction: Transaction): Promise<void> {
    room.bookingId = bookingId;
    await room.save({ transaction });
  }

  async bulkCreateForDates({
    hotelId,
    roomCategoryId,
    price,
    dates,
    roomCount,
  }: {
    hotelId: number;
    roomCategoryId: number;
    price: number;
    dates: Date[];
    roomCount: number;
  }): Promise<void> {
    const rows = dates.flatMap((date) =>
      Array.from({ length: roomCount }, () => ({
        hotelId,
        roomCategoryId,
        price,
        dateOfAvailability: date,
      })),
    );
    await this.model.bulkCreate(rows);
  }
}
