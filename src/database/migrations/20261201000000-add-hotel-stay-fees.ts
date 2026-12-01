import { QueryInterface } from "sequelize";

export default {
  async up(queryInterface: QueryInterface) {
    await queryInterface.sequelize.query(`
      ALTER TABLE hotels
        ADD COLUMN cleaningFee DECIMAL(10, 2) NULL,
        ADD COLUMN extraPersonFee DECIMAL(10, 2) NULL,
        ADD COLUMN guestsIncluded INT NULL,
        ADD COLUMN maxGuests INT NULL;
    `);
  },

  async down(queryInterface: QueryInterface) {
    await queryInterface.sequelize.query(`
      ALTER TABLE hotels
        DROP COLUMN cleaningFee,
        DROP COLUMN extraPersonFee,
        DROP COLUMN guestsIncluded,
        DROP COLUMN maxGuests;
    `);
  },
};
