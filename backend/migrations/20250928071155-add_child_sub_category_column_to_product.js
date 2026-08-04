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

    await queryInterface.addColumn('products', 'sub_category_id', {
      type: Sequelize.INTEGER, // change type as needed
      allowNull: true,
      defaultValue: null
    });
    await queryInterface.addColumn('products', 'child_category_id', {
      type: Sequelize.INTEGER, // change type as needed
      allowNull: true,
      defaultValue: null
    });
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
    await queryInterface.removeColumn('products', 'sub_category_id');
    await queryInterface.removeColumn('products', 'child_category_id');
  }
};
