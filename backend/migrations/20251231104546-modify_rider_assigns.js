'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // 1️⃣ Rename column
    await queryInterface.renameColumn(
      'rider_assigns',        // table name
      'order_id',             // old column name
      'order_details_id'      // new column name
    );

    // 2️⃣ Change column type
    await queryInterface.changeColumn(
      'rider_assigns',
      'order_details_id',
      {
        type: Sequelize.STRING,   // new type
        allowNull: false,         // adjust as needed
        // comment: 'References order_details.id'
      }
    );
  },

  async down(queryInterface, Sequelize) {
    // Revert type
    await queryInterface.changeColumn(
      'rider_assigns',
      'order_details_id',
      {
        type: Sequelize.INTEGER,
        allowNull: true,
        // comment: 'Previous order_id column'
      }
    );

    // Revert column name
    await queryInterface.renameColumn(
      'rider_assigns',
      'order_details_id',
      'order_id'
    );
  }
};
