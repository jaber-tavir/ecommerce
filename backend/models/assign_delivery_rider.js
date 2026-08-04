import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const AssignDeliveryRider = sequelize.define('AssignDeliveryRider', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  
  rider_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  
  order_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  
  assign_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  },

  status: {
    type: DataTypes.STRING(255),
    allowNull: true,
    defaultValue: "pending",
    comment: "rider status"       
  },
  
  status_updated_at: {
    type: DataTypes.DATE,
    allowNull: false
  },
  
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  
  updated_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'assign_delivery_riders',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  underscored: true
});

// Define associations
AssignDeliveryRider.associate = (models) => {
  // Association with Rider/User model (assuming it exists)
  AssignDeliveryRider.belongsTo(models.Rider, {
    foreignKey: 'rider_id',
    as: 'rider'
  });
  
  // Association with Order model (assuming it exists)
  AssignDeliveryRider.belongsTo(models.Order, {
    foreignKey: 'order_id',
    as: 'order'
  });
  
  // Association with Admin/User who assigned the rider
  AssignDeliveryRider.belongsTo(models.User, {
    foreignKey: 'assign_by',
    as: 'assigner'
  });
};

export default AssignDeliveryRider;