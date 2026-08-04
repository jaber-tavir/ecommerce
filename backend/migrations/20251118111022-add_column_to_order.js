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
    await queryInterface.addColumn("orders", "payment_session_id", { type: Sequelize.TEXT, allowNull: true });
    await queryInterface.addColumn("orders", "paypal_order_id", { type: Sequelize.TEXT, allowNull: true });
    await queryInterface.addColumn("orders", "paypal_capture_id", { type: Sequelize.TEXT, allowNull: true });
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
    await queryInterface.removeColumn('orders', 'payment_session_id');
    await queryInterface.removeColumn('orders', 'paypal_order_id');
    await queryInterface.removeColumn('orders', 'paypal_capture_id');
  }
};
