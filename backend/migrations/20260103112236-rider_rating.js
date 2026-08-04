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

     await queryInterface.createTable("rider_ratings", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      
      rider_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },

      seller_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },

      customer_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },

        order_details_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },

      rating: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
        rating_from: {
        type: Sequelize.STRING(255),
        allowNull: true,
        comment: "two kind of rating here, 1.from seller, 2.from customer"
      },

      comment: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
      }
    });
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */

    await queryInterface.dropTable('rider_rating');
  }
};
