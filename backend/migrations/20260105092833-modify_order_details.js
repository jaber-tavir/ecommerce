'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('order_details', 'rider_assigned_date', {
      type: Sequelize.DATE,
      allowNull: true,
      // after: 'rider_id' // optional, MySQL only
    });

    await queryInterface.addColumn('order_details', 'received_date', {
      type: Sequelize.DATE,
      allowNull: true,
      // after: 'rider_assigned_date'
    });

    await queryInterface.addColumn('order_details', 'completed_date', {
      type: Sequelize.DATE,
      allowNull: true,
      // after: 'received_date'
    });

     await queryInterface.addColumn('order_details', 'admin_pickup_status', {
      type: Sequelize.STRING(255),
      allowNull: true,
      after: 'pickup_status'
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('order_details', 'rider_assigned_date');
    await queryInterface.removeColumn('order_details', 'received_date');
    await queryInterface.removeColumn('order_details', 'completed_date');
  }
};
