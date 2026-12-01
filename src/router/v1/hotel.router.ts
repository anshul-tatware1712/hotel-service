import {
  createHotelHandler,
  getAllHotelsHandler,
  getHotelByIdHandler,
  getHotelReviewsHandler,
  searchHotelsHandler,
  updateHotelHandler,
  deleteHotelHandler,
} from "#controller/hotel.controller.js";
import { validateSchema } from "#middleware/validation.middleware.js";
import { validateIdParam } from "#middleware/id.validation.middleware.js";
import { requireAdmin } from "#middleware/admin.middleware.js";
import { hotelSchema, hotelUpdateSchema } from "#schemas/hotel.schema.js";
import { Router } from "express";

const hotelRouter = Router();

hotelRouter.param("id", validateIdParam);

hotelRouter.post("/", requireAdmin, validateSchema(hotelSchema), createHotelHandler);
hotelRouter.get("/", getAllHotelsHandler);
hotelRouter.get("/search", searchHotelsHandler);
hotelRouter.get("/:id", getHotelByIdHandler);
hotelRouter.get("/:id/reviews", getHotelReviewsHandler);
hotelRouter.put("/:id", requireAdmin, validateSchema(hotelUpdateSchema), updateHotelHandler);
hotelRouter.delete("/:id", requireAdmin, deleteHotelHandler);

export default hotelRouter;
