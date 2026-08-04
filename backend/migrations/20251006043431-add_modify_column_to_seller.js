'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // ✅ Rename existing column
    await queryInterface.renameColumn('sellers', 'shop_name', 'business_name');

    // ✅ Add new columns
    await queryInterface.addColumn('sellers', 'business_type', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('sellers', 'licence_number', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('sellers', 'tax_number', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('sellers', 'nid', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('sellers', 'vat', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('sellers', 'address', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('sellers', 'division_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
    await queryInterface.addColumn('sellers', 'district_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
    await queryInterface.addColumn('sellers', 'upazilla_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
    await queryInterface.addColumn('sellers', 'union_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    // ✅ Revert column rename
    await queryInterface.renameColumn('sellers', 'business_name', 'shop_name');

    // ✅ Remove all newly added columns
    await queryInterface.removeColumn('sellers', 'business_type');
    await queryInterface.removeColumn('sellers', 'licence_number');
    await queryInterface.removeColumn('sellers', 'tax_number');
    await queryInterface.removeColumn('sellers', 'nid');
    await queryInterface.removeColumn('sellers', 'vat');
    await queryInterface.removeColumn('sellers', 'address');
    await queryInterface.removeColumn('sellers', 'division_id');
    await queryInterface.removeColumn('sellers', 'district_id');
    await queryInterface.removeColumn('sellers', 'upazilla_id');
    await queryInterface.removeColumn('sellers', 'union_id');
  },
};
