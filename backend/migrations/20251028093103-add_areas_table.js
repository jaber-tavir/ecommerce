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
    await queryInterface.createTable('areas', { 
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true }, 
      user_id: { type: Sequelize.INTEGER, allowNull: false }, 
      title: { type: Sequelize.STRING, allowNull: false },
      price: { type: Sequelize.DOUBLE(20,2), allowNull: false },
      extra_price: { type: Sequelize.DOUBLE(20,2), allowNull: false },
      after_weight: { type: Sequelize.DOUBLE(20,2), allowNull: false },
      division_id: { type: Sequelize.INTEGER, allowNull: false },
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
    await queryInterface.dropTable('areas');
  }
};
