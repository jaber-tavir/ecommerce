'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn(
      "order_details",
      "rider_assign_status",
      {
        type: Sequelize.INTEGER,   
        allowNull: false,          
        defaultValue: 0,           
        comment: "0 = not assigned, 1 = assigned"
      }
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("order_details", "rider_assign_status");
  }
};
