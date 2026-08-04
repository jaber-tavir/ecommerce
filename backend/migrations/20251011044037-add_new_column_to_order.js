'use strict';

const { defaultValueSchemable } = require('sequelize/lib/utils');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    /**
     * Add altering commands here.
     *
     * Example:
     * await queryInterface.createTable('users', { id: Sequelize.INTEGER });
     */
    await queryInterface.changeColumn('orders', 'shipping_type', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('orders', 'shipping_amount', {
      type: Sequelize.DOUBLE(20, 2),
      allowNull: true,
      defaultValue: 0.00
    });
    await queryInterface.addColumn('orders', 'sub_total', {
      type: Sequelize.DOUBLE(20, 2),
      allowNull: false,
      defaultValue: 0.00
    });
    await queryInterface.addColumn('orders', 'division_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
    await queryInterface.addColumn('orders', 'district_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
    await queryInterface.addColumn('orders', 'upazilla_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
    await queryInterface.addColumn('orders', 'union_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
    await queryInterface.removeColumn('orders', 'shipping_amount');
    await queryInterface.removeColumn('orders', 'sub_total');
    await queryInterface.removeColumn('orders', 'division_id');
    await queryInterface.removeColumn('orders', 'district_id');
    await queryInterface.removeColumn('orders', 'upazilla_id');
    await queryInterface.removeColumn('orders', 'union_id');
    await queryInterface.changeColumn("reviews", "shipping_type", {
      type: Sequelize.STRING,
      allowNull: false,
    })
  }
};
