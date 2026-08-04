'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    /**
     * Add altering commands here.
     *
     * Example:
     * await queryInterface.createTable('users', { id: Sequelize.INTEGER });
     */
    await queryInterface.renameColumn("payment_methods", "addon_identifier", "identifier");

    // 2. Change type of the renamed column
    await queryInterface.changeColumn("payment_methods", "identifier", {
      type: Sequelize.TEXT,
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
    await queryInterface.changeColumn("payment_methods", "identifier", {
      type: Sequelize.STRING(191),
      allowNull: true,
    });

    // Rollback: rename back
    await queryInterface.renameColumn("payment_methods", "identifier", "addon_identifier");

  }
};
