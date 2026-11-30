export interface hotelDto {
  name: string;
  address: string;
  city: string;
  country: string;
}

export type HotelSort = "rating" | "price-asc" | "price-desc";

export interface HotelSearchFilters {
  city?: string;
  country?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  amenities?: string[];
  sort?: HotelSort;
  limit?: number;
  offset?: number;
}
