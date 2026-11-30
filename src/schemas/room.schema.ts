import z from "zod";

const reserveRoomsSchema = z.strictObject({
  bookingId: z.number().int().positive(),
  roomCategoryId: z.number().int().positive(),
  checkInDate: z.iso.date(),
  checkOutDate: z.iso.date(),
});

export { reserveRoomsSchema };
