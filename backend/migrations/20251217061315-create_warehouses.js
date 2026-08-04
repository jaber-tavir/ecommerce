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

     await queryInterface.createTable("warehouses", {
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
    
      title: { 
        type: Sequelize.TEXT("long"), 
        allowNull: true 
      },
       contact_person: { 
        type: Sequelize.STRING(255), 
        allowNull: true 
      },

      phone: { 
        type: Sequelize.INTEGER, 
        allowNull: true,
      },
      country_id: { 
        type: Sequelize.STRING(255), 
        allowNull: true 
      },
       state_id: { 
        type: Sequelize.STRING(255), 
        allowNull: true 
      },
       city_id: { 
        type: Sequelize.STRING(255), 
        allowNull: true 
      },

      postal_code: { 
        type: Sequelize.STRING(255), 
        allowNull: true 
      },

      status: { 
        type: Sequelize.INTEGER, 
        allowNull: true, 
        defaultValue: 1 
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
    await queryInterface.dropTable('warehouses');
  }
};
