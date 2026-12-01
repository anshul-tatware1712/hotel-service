import type { hotelDto, HotelSearchFilters } from "#dto/hotel.dto.js";
import { HotelRepository } from "#repository/hotel.repository.js";

const hotelRepository = new HotelRepository();

export async function createHotelService(hotelData: hotelDto) {
  const hotel = await hotelRepository.create(hotelData);
  return hotel;
}

export async function getHotelByIdService(id: number) {
  const hotel = await hotelRepository.findById(id);
  if (!hotel) return hotel;
  const amenities = await hotelRepository.findAmenityNames(id);
  return { ...hotel.toJSON(), amenities };
}

export async function getAllHotelsService() {
  const hotels = await hotelRepository.findAll();
  return hotels;
}

export async function searchHotelsService(filters: HotelSearchFilters) {
  const hotels = await hotelRepository.search(filters);
  return hotels;
}

export async function deleteHotelService(id: number) {
  const response = await hotelRepository.softDelete(id);
  return response;
}

export async function updateHotelService(id: number, hotelData: Partial<hotelDto>) {
  const hotel = await hotelRepository.update(id, hotelData);
  return hotel;
}

export async function getHotelReviewsService(id: number, limit: number, offset: number) {
  return hotelRepository.findReviews(id, limit, offset);
}
