import { DataTypes } from "sequelize";
import {sequelize} from "../config/db.js";

const PaymentMethod = sequelize.define("PaymentMethod", {
  id: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(255), allowNull: false },
  active: { type: DataTypes.TINYINT(1), allowNull: false, defaultValue: 0 },
  identifier: { type: DataTypes.TEXT, allowNull: true },
  created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, {
  tableName: "payment_methods",
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at"
});

export default PaymentMethod;
