import logger from "#config/logger.js";
import { sequelize } from "#config/database.config.js";
import { RoomRepository } from "#repository/room.repository.js";
import { RoomCategoryRepository } from "#repository/room.category.repository.js";
import { ConflictError } from "#utils/app.errors.js";
import type { ReserveRoomsDto } from "#dto/room.dto.js";

const ROOM_AVAILABILITY_WINDOW_DAYS = 30;

const roomRepository = new RoomRepository();
const roomCategoryRepository = new RoomCategoryRepository();

function toDateOnly(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

// Locks and assigns one free room per night for [checkInDate, checkOutDate); rolls back entirely if any night is unavailable.
export async function reserveRoomsForBookingService({ bookingId, roomCategoryId, checkInDate, checkOutDate }: ReserveRoomsDto): Promise<number> {
  const startDate = toDateOnly(new Date(checkInDate));
  const endDate = toDateOnly(new Date(checkOutDate));

  if (endDate <= startDate) {
    throw new ConflictError("checkOutDate must be after checkInDate");
  }

  return sequelize.transaction(async (transaction) => {
    let nightsReserved = 0;
    for (let date = startDate; date < endDate; date = addDays(date, 1)) {
      const room = await roomRepository.findAndLockAvailableRoom(roomCategoryId, date, transaction);
      if (!room) {
        throw new ConflictError(`No room available for category ${roomCategoryId} on ${date.toISOString().slice(0, 10)}`);
      }
      await roomRepository.assignBooking(room, bookingId, transaction);
      nightsReserved += 1;
    }

    logger.info(`Reserved ${nightsReserved} room-nights for booking ${bookingId} (category ${roomCategoryId})`);
    return nightsReserved;
  });
}

export async function extendRoomAvailabilityService(): Promise<void> {
  const today = toDateOnly(new Date());
  const windowEnd = addDays(today, ROOM_AVAILABILITY_WINDOW_DAYS - 1);

  const roomCategories = await roomCategoryRepository.findAllActive();

  for (const roomCategory of roomCategories) {
    const latestDate = await roomRepository.findLatestAvailabilityDate(roomCategory.id);
    const nextDate = latestDate ? addDays(toDateOnly(latestDate), 1) : today;

    const missingDates: Date[] = [];
    for (let date = nextDate; date <= windowEnd; date = addDays(date, 1)) {
      missingDates.push(date);
    }

    if (missingDates.length === 0) {
      continue;
    }

    await roomRepository.bulkCreateForDates({
      hotelId: roomCategory.hotelId,
      roomCategoryId: roomCategory.id,
      price: roomCategory.price,
      dates: missingDates,
      roomCount: roomCategory.roomCount,
    });
    logger.info(`Generated ${roomCategory.roomCount} rooms × ${missingDates.length} day(s) for category ${roomCategory.id}`);
  }
}
