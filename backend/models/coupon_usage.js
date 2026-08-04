import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const CouponUsage = sequelize.define("CouponUsage", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  coupon_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  updated_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  }
}, {
  tableName: "coupon_usages",
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
});

export default CouponUsage;
