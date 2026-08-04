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

    await queryInterface.createTable('area_values', { 
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true }, 
      area_id: { type: Sequelize.INTEGER, allowNull: false },
      district_id: { type: Sequelize.INTEGER, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW, },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW, },
    });
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
    await queryInterface.dropTable('area_values');
  }
};
