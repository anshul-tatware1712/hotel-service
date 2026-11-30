import { QueryInterface } from "sequelize";

export default {
  async up(queryInterface: QueryInterface) {
    await queryInterface.sequelize.query(`
      ALTER TABLE hotels
        ADD COLUMN imageUrl VARCHAR(2048) NULL,
        ADD COLUMN description TEXT NULL,
        ADD COLUMN price DECIMAL(10, 2) NULL,
        ADD COLUMN rating DECIMAL(3, 1) NULL,
        ADD COLUMN latitude DECIMAL(10, 7) NULL,
        ADD COLUMN longitude DECIMAL(10, 7) NULL;
    `);
  },

  async down(queryInterface: QueryInterface) {
    await queryInterface.sequelize.query(`
      ALTER TABLE hotels
        DROP COLUMN imageUrl,
        DROP COLUMN description,
        DROP COLUMN price,
        DROP COLUMN rating,
        DROP COLUMN latitude,
        DROP COLUMN longitude;
    `);
  },
};
