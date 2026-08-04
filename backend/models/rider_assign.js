import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const RiderAssign = sequelize.define(
  "RiderAssign",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    assigned_by: {
      type: DataTypes.STRING(256),
      allowNull: false,
    },

    status: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: "rider_assigned",
    },
    updated_by: {
      type: DataTypes.STRING(256),
      allowNull: true,
    },

    order_details_id: {
      type: DataTypes.STRING(256),
      allowNull: false,
    },

    rider_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "rider_assigns",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

/**
 * Associations
 */
RiderAssign.associate = (models) => {
  // RiderAssign -> Rider
  RiderAssign.belongsTo(models.Rider, {
    foreignKey: "rider_id",
    as: "rider",
  });

  // RiderAssign -> Order
  // RiderAssign.belongsTo(models.Order, {
  //   foreignKey: "order_id",
  //   as: "order",
  // });
};

export default RiderAssign;
