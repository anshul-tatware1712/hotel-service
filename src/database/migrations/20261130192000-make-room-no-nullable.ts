import { QueryInterface } from "sequelize";

export default {
  async up(queryInterface: QueryInterface) {
    await queryInterface.sequelize.query(`ALTER TABLE rooms MODIFY room_no INT NULL;`);
  },

  async down(queryInterface: QueryInterface) {
    await queryInterface.sequelize.query(`ALTER TABLE rooms MODIFY room_no INT NOT NULL;`);
  },
};
