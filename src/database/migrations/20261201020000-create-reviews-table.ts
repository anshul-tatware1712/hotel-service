import { QueryInterface } from "sequelize";

export default {
  async up(queryInterface: QueryInterface) {
    await queryInterface.sequelize.query(`
      CREATE TABLE reviews (
        id INT AUTO_INCREMENT PRIMARY KEY,
        hotelId INT NOT NULL,
        reviewerName VARCHAR(255) NOT NULL,
        comment TEXT NOT NULL,
        reviewedAt DATETIME NOT NULL,
        INDEX reviews_hotel_date_idx (hotelId, reviewedAt),
        CONSTRAINT reviews_hotel_fk FOREIGN KEY (hotelId) REFERENCES hotels (id) ON DELETE CASCADE
      );
    `);
  },

  async down(queryInterface: QueryInterface) {
    await queryInterface.sequelize.query(`DROP TABLE reviews;`);
  },
};
