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

    await queryInterface.createTable("riders", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      full_name: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      mobile: {
        type: Sequelize.STRING(20),
        allowNull: false
      },
      alt_mobile: {
        type: Sequelize.STRING(20),
        allowNull: true
      },
      email: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      gender: {
        type: Sequelize.ENUM('male', 'female', 'other'),
        allowNull: true
      },
      dob: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },
      joining_date: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },
      profile_photo: {
        type: Sequelize.STRING(500),
        allowNull: true,
        comment: 'Profile photo file path'
      },
      user_id: {
        type: Sequelize.STRING(255),
        allowNull: true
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
      post_code: {
        type: Sequelize.STRING(20),
        allowNull: true
      },
      present_address: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      working_area: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      warehouse_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'warehouses',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      vehicle_type: {
        type: Sequelize.ENUM('bike', 'cycle', 'car', 'van'),
        allowNull: true
      },
      vehicle_number: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      vehicle_brand: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      vehicle_model: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      vehicle_color: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      nid_number: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      nid_front: {
        type: Sequelize.STRING(500),
        allowNull: true,
        comment: 'NID front image file path'
      },
      nid_back: {
        type: Sequelize.STRING(500),
        allowNull: true,
        comment: 'NID back image file path'
      },
      driving_license: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      license_expiry: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },
      license_image: {
        type: Sequelize.STRING(500),
        allowNull: true,
        comment: 'Driving license image file path'
      },
      status: {
        type: Sequelize.INTEGER,
        allowNull: true,
        defaultValue: 1,
        comment: '1=Active, 0=Inactive'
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

    // Add indexes for better performance
    await queryInterface.addIndex('riders', ['mobile'], {
      name: 'riders_mobile_index',
      unique: true
    });

    await queryInterface.addIndex('riders', ['email'], {
      name: 'riders_email_index',
      unique: true,
      where: {
        email: {
          [Sequelize.Op.ne]: null
        }
      }
    });

    await queryInterface.addIndex('riders', ['warehouse_id'], {
      name: 'riders_warehouse_id_index'
    });

    await queryInterface.addIndex('riders', ['vehicle_number'], {
      name: 'riders_vehicle_number_index',
      unique: true,
      where: {
        vehicle_number: {
          [Sequelize.Op.ne]: null
        }
      }
    });
  },

  async down(queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
    await queryInterface.dropTable('riders');
  }
};