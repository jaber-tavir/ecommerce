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

    await queryInterface.addColumn('addresses', 'type', {
      type: Sequelize.ENUM('warehouse', 'return', 'default'),
      allowNull: false,
      defaultValue: 'default',
    });
    await queryInterface.addColumn('addresses', 'contact_person', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('addresses', 'division_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
    await queryInterface.addColumn('addresses', 'district_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
    await queryInterface.addColumn('addresses', 'upazilla_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
    await queryInterface.addColumn('addresses', 'union_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */

    await queryInterface.removeColumn('addresses', 'contact_person');
    await queryInterface.removeColumn('addresses', 'type');
    await queryInterface.removeColumn('addresses', 'division_id');
    await queryInterface.removeColumn('addresses', 'district_id');
    await queryInterface.removeColumn('addresses', 'upazilla_id');
    await queryInterface.removeColumn('addresses', 'union_id');
  }
};
