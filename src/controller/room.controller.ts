import { reserveRoomsForBookingService } from "#service/room.service.js";
import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

export async function reserveRoomsHandler(req: Request, res: Response) {
  const nightsReserved = await reserveRoomsForBookingService(req.body);
  res.status(StatusCodes.OK).json({
    message: "Rooms reserved successfully",
    data: { nightsReserved },
    success: true,
  });
}
