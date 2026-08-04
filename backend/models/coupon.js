import { DataTypes } from "sequelize";
import {sequelize} from "../config/db.js";

const Coupon = sequelize.define("Coupon", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  type: { type: DataTypes.STRING(255), allowNull: false },
  title: { type: DataTypes.STRING(255), allowNull: false },
  code: { type: DataTypes.STRING(255), allowNull: false },
  details: { type: DataTypes.TEXT("long"), allowNull: false },
  discount: { type: DataTypes.DOUBLE(20, 2), allowNull: false },
  discount_type: { type: DataTypes.STRING(100), allowNull: false },
  product_ids: { type: DataTypes.STRING(100), allowNull: false },
  category_ids: { type: DataTypes.STRING(100), allowNull: false },
  brand_ids: { type: DataTypes.STRING(100), allowNull: false },
  custome_users: { type: DataTypes.STRING(100), allowNull: false },
  start_date: { type: DataTypes.INTEGER, allowNull: true },
  end_date: { type: DataTypes.INTEGER, allowNull: true },
  status: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, {
  tableName: "coupons",
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
});

export default Coupon;
