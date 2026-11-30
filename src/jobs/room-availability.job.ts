import cron from "node-cron";
import logger from "#config/logger.js";
import { extendRoomAvailabilityService } from "#service/room.service.js";

export function scheduleRoomAvailabilityJob(): void {
  cron.schedule("0 0 * * *", async () => {
    try {
      await extendRoomAvailabilityService();
      logger.info("Room availability window extended successfully");
    } catch (error) {
      logger.error("Failed to extend room availability window", { error });
    }
  });
}
