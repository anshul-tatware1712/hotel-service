import { reserveRoomsHandler } from "#controller/room.controller.js";
import { validateSchema } from "#middleware/validation.middleware.js";
import { reserveRoomsSchema } from "#schemas/room.schema.js";
import { Router } from "express";

const roomRouter = Router();

roomRouter.post("/reserve", validateSchema(reserveRoomsSchema), reserveRoomsHandler);

export default roomRouter;
