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

    await queryInterface.addColumn("order_details", "pickup_status", { type: Sequelize.STRING, allowNull: true});
    await queryInterface.addColumn("order_details", "pickup_notes", { type: Sequelize.STRING, allowNull: true});
    await queryInterface.addColumn("order_details", "pickup_qty", { type: Sequelize.INTEGER, allowNull: true,comment: 'Rider recieved qty from warehouse'});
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
