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
    await queryInterface.addColumn("order_details", "delivery_type", { type: Sequelize.TEXT, allowNull: true });
    await queryInterface.addColumn("order_details", "user_warehouse_id", { type: Sequelize.TEXT, allowNull: true });
    await queryInterface.addColumn("order_details", "admin_warehouse_id", { type: Sequelize.TEXT, allowNull: true });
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
