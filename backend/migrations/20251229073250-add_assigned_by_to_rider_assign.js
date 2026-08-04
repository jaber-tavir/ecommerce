'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {

  /**
   * Add altering commands here.
   *
   * Example:
   * await queryInterface.createTable('users', { id: Sequelize.INTEGER });
   */

  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn(
      'rider_assigns',
      'assigned_by',
      {
        type: Sequelize.STRING(8),
        allowNull: true,
     
        comment: 'user ID',
        after: 'id'
      }
    );

    await queryInterface.addColumn(
      'rider_assigns',
      'updated_by',
      {
        type: Sequelize.STRING(8),
        allowNull: true,
        comment: 'user ID',
        after: 'id'
      }
    );
  },


  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('rider_assigns', 'assigned_by');
    await queryInterface.removeColumn('rider_assigns', 'updated_by');
  }
};
