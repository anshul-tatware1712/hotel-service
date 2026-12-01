import {
  createHotelService,
  deleteHotelService,
  getAllHotelsService,
  getHotelByIdService,
  getHotelReviewsService,
  searchHotelsService,
  updateHotelService,
} from "#service/hotel.service.js";
import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

export async function createHotelHandler(req: Request, res: Response, next: NextFunction) {
  const hotelResponse = await createHotelService(req.body);

  res.status(StatusCodes.CREATED).json({
    message: "Hotel created successfully",
    data: hotelResponse,
    success: true,
  });
}

export async function getHotelByIdHandler(req: Request, res: Response, next: NextFunction) {
  const hotelResponse = await getHotelByIdService(Number(req.params.id));
  res.status(StatusCodes.OK).json({
    message: "Hotel found successfully",
    data: hotelResponse,
    success: true,
  });
}

export async function getAllHotelsHandler(req: Request, res: Response, next: NextFunction) {
  const hotelsResponse = await getAllHotelsService();
  res.status(StatusCodes.OK).json({
    message: "Hotels found successfully",
    data: hotelsResponse,
    success: true,
  });
}

export async function searchHotelsHandler(req: Request, res: Response, next: NextFunction) {
  const { city, country, minPrice, maxPrice, minRating, amenities, sort, limit, offset } = req.query;

  const hotelsResponse = await searchHotelsService({
    city: city as string | undefined,
    country: country as string | undefined,
    minPrice: minPrice !== undefined ? Number(minPrice) : undefined,
    maxPrice: maxPrice !== undefined ? Number(maxPrice) : undefined,
    minRating: minRating !== undefined ? Number(minRating) : undefined,
    amenities: amenities ? (amenities as string).split(",").map((name) => name.trim()) : undefined,
    sort: sort === "price-asc" || sort === "price-desc" ? sort : "rating",
    limit: limit !== undefined ? Number(limit) : undefined,
    offset: offset !== undefined ? Number(offset) : undefined,
  });

  res.status(StatusCodes.OK).json({
    message: "Hotels found successfully",
    data: hotelsResponse,
    success: true,
  });
}

export async function deleteHotelHandler(req: Request, res: Response, next: NextFunction) {
  const hotelsResponse = await deleteHotelService(Number(req.params.id));
  res.status(StatusCodes.OK).json({
    message: "Hotels deleted successfully",
    data: hotelsResponse,
    success: true,
  });
}

export async function updateHotelHandler(req: Request, res: Response, next: NextFunction) {
  const hotelResponse = await updateHotelService(Number(req.params.id), req.body);
  res.status(StatusCodes.OK).json({
    message: "Hotel updated successfully",
    data: hotelResponse,
    success: true,
  });
}

export async function getHotelReviewsHandler(req: Request, res: Response) {
  const limit = Math.min(Math.max(Math.floor(Number(req.query.limit)) || 10, 1), 50);
  const offset = Math.max(Math.floor(Number(req.query.offset)) || 0, 0);
  const reviews = await getHotelReviewsService(Number(req.params.id), limit, offset);
  res.status(StatusCodes.OK).json({
    message: "Reviews found successfully",
    data: reviews,
    success: true,
  });
}
