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
    await queryInterface.createTable("seller_package_payment_history", {
      id: { 
        type: Sequelize.INTEGER, 
        primaryKey: true, 
        autoIncrement: true, 
        allowNull: false 
      },
      user_id: { 
        type: Sequelize.INTEGER, 
        allowNull: false 
      },
      seller_package_id: { 
        type: Sequelize.INTEGER, 
        allowNull: false 
      },
      amount: { 
        type: Sequelize.DOUBLE(20, 2), 
        allowNull: false, 
        defaultValue: 0.0 
      },
      payment_method: { 
        type: Sequelize.STRING(255), 
        allowNull: false 
      },
      payment_details: { 
        type: Sequelize.TEXT("long"), 
        allowNull: true 
      },
      approval: { 
        type: Sequelize.INTEGER, 
        allowNull: false 
      },
      offline_payment: { 
        type: Sequelize.INTEGER, 
        allowNull: false, 
        comment: "1=offline payment, 2=online payment" 
      },
      reciept: { 
        type: Sequelize.STRING(150), 
        allowNull: true 
      },
      transaction_id: { 
        type: Sequelize.STRING(255), 
        allowNull: true 
      },
      product_upload_limit: { 
        type: Sequelize.INTEGER, 
        allowNull: true, 
        defaultValue: 0 
      },
      commission: { 
        type: Sequelize.DOUBLE(20, 2), 
        allowNull: true, 
        defaultValue: 0.0 
      },
      duration: { 
        type: Sequelize.STRING(100), 
        allowNull: true 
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
    await queryInterface.dropTable("seller_package_payment_history");
  }
};
