'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    /**
     * Add altering commands here.
     *
     * Example:
     * await queryInterface.createTable('users', { id: Sequelize.INTEGER });
     */

     await queryInterface.addColumn("coupons", "title", { type: Sequelize.TEXT, allowNull: true });
     await queryInterface.addColumn("coupons", "custome_users", { type: Sequelize.TEXT, allowNull: true });
     await queryInterface.addColumn("coupons", "product_ids", { type: Sequelize.TEXT, allowNull: true });
     await queryInterface.addColumn("coupons", "category_ids", { type: Sequelize.TEXT, allowNull: true });
     await queryInterface.addColumn("coupons", "brand_ids", { type: Sequelize.TEXT, allowNull: true });
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
  }
};
