export interface hotelDto {
  name: string;
  address: string;
  city: string;
  country: string;
}

export interface HotelSearchFilters {
  city?: string;
  country?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  amenities?: string[];
  limit?: number;
  offset?: number;
}
