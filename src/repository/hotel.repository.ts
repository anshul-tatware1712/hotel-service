import logger from "#config/logger.js";
import { Hotel } from "#database/models/hotel.js";
import { NotFoundError } from "#utils/app.errors.js";
import { BaseRepository } from "./base.repository.js";
import { Op, QueryTypes } from "@sequelize/core";
import type { HotelSearchFilters, HotelSort } from "#dto/hotel.dto.js";

const SORT_ORDERS: Record<HotelSort, [string, "ASC" | "DESC"][]> = {
  rating: [
    ["rating", "DESC"],
    ["id", "ASC"],
  ],
  "price-asc": [
    ["price", "ASC"],
    ["id", "ASC"],
  ],
  "price-desc": [
    ["price", "DESC"],
    ["id", "ASC"],
  ],
};

export interface HotelReview {
  id: number;
  reviewerName: string;
  comment: string;
  reviewedAt: Date;
}

export class HotelRepository extends BaseRepository<Hotel> {
  constructor() {
    super(Hotel);
  }

  async findAmenityNames(hotelId: number): Promise<string[]> {
    const rows = await this.model.sequelize!.query<{ name: string }>(
      `SELECT a.name FROM hotel_amenities ha JOIN amenities a ON a.id = ha.amenityId WHERE ha.hotelId = :hotelId ORDER BY a.name`,
      { replacements: { hotelId }, type: QueryTypes.SELECT },
    );
    return rows.map((row) => row.name);
  }

  async findReviews(hotelId: number, limit: number, offset: number): Promise<HotelReview[]> {
    return this.model.sequelize!.query<HotelReview>(
      `SELECT id, reviewerName, comment, reviewedAt FROM reviews WHERE hotelId = :hotelId ORDER BY reviewedAt DESC, id DESC LIMIT :limit OFFSET :offset`,
      { replacements: { hotelId, limit, offset }, type: QueryTypes.SELECT },
    );
  }

  async findAll() {
    const hotels = await this.model.findAll({
      where: {
        deletedAt: null,
      },
    });

    if (!hotels) {
      logger.error(`No hotels found`);
      throw new NotFoundError(`No hotels found`);
    }

    logger.info(`Hotels found: ${hotels.length}`);
    return hotels;
  }

  async search(filters: HotelSearchFilters) {
    const where: Record<string, unknown> = { deletedAt: null };

    if (filters.city) where.city = filters.city;
    if (filters.country) where.country = filters.country;
    if (filters.minRating !== undefined) where.rating = { [Op.gte]: filters.minRating };
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      where.price = {
        ...(filters.minPrice !== undefined ? { [Op.gte]: filters.minPrice } : {}),
        ...(filters.maxPrice !== undefined ? { [Op.lte]: filters.maxPrice } : {}),
      };
    }

    if (filters.amenities && filters.amenities.length > 0) {
      const placeholders = filters.amenities.map((_, i) => `:amenity${i}`).join(", ");
      const replacements = Object.fromEntries(filters.amenities.map((name, i) => [`amenity${i}`, name]));
      const matchingHotelIds = await this.model.sequelize!.query<{ hotelId: number }>(
        `SELECT ha.hotelId
         FROM hotel_amenities ha
         JOIN amenities a ON a.id = ha.amenityId
         WHERE a.name IN (${placeholders})
         GROUP BY ha.hotelId
         HAVING COUNT(DISTINCT a.name) = :amenityCount`,
        { replacements: { ...replacements, amenityCount: filters.amenities.length }, type: QueryTypes.SELECT },
      );
      const ids = matchingHotelIds.map((row) => row.hotelId);
      if (ids.length === 0) return [];
      where.id = { [Op.in]: ids };
    }

    return this.model.findAll({
      where,
      limit: filters.limit ?? 20,
      offset: filters.offset ?? 0,
      order: SORT_ORDERS[filters.sort ?? "rating"],
    });
  }

  async softDelete(id: number) {
    const hotel = await this.model.findByPk(id);

    if (!hotel) {
      logger.error(`Hotel not found: ${id}`);
      throw new NotFoundError(`Hotel with id ${id} not found`);
    }

    hotel.deletedAt = new Date();
    await hotel.save();
    logger.info(`Hotel soft deleted: ${hotel.id}`);
    return true;
  }
}
