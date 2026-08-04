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
     await queryInterface.addColumn("seller_package_payments", "product_upload_limit", { type: Sequelize.INTEGER, allowNull: true, defaultValue: 0, });
     await queryInterface.addColumn("seller_package_payments", "commission", { type: Sequelize.DOUBLE, allowNull: true, defaultValue: 0, });
     await queryInterface.addColumn("seller_package_payments", "duration", { type: Sequelize.STRING(100), allowNull: true, defaultValue: null, });
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
    await queryInterface.removeColumn('seller_package_payments', 'product_upload_limit');
    await queryInterface.removeColumn('seller_package_payments', 'commission');
    await queryInterface.removeColumn('seller_package_payments', 'duration');
  }
};
