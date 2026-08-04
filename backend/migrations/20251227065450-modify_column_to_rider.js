'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn(
      'riders',
      'rider_user_id',
      {
        type: Sequelize.STRING(8),
        allowNull: true,
        unique: true,
        comment: 'rider user ID',
        after: 'id'
      }
    );
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('riders', 'rider_user_id');
  }
};
