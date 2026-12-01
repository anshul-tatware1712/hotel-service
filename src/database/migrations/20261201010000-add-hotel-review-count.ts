import { QueryInterface } from "sequelize";

export default {
  async up(queryInterface: QueryInterface) {
    await queryInterface.sequelize.query(`ALTER TABLE hotels ADD COLUMN reviewCount INT NOT NULL DEFAULT 0;`);
  },

  async down(queryInterface: QueryInterface) {
    await queryInterface.sequelize.query(`ALTER TABLE hotels DROP COLUMN reviewCount;`);
  },
};
