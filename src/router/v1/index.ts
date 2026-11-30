import { Router } from "express";
import hotelRouter from "./hotel.router.js";
import roomCategoryRouter from "./room.category.router.js";
import roomRouter from "./room.router.js";

const v1Router = Router();

v1Router.use("/hotel", hotelRouter);
v1Router.use("/room-category", roomCategoryRouter);
v1Router.use("/room", roomRouter);

export default v1Router;
