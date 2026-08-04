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

    await queryInterface.addColumn("orders", "delivery_type", { type: Sequelize.TEXT, allowNull: true });
    await queryInterface.addColumn("orders", "user_warehouse_id", { type: Sequelize.TEXT, allowNull: true });
    await queryInterface.addColumn("orders", "admin_warehouse_id", { type: Sequelize.TEXT, allowNull: true });
    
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
