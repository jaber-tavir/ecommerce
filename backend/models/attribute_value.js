import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js"; // note the .js extension

const AttributeValue = sequelize.define('AttributeValue', {
  value: { type: DataTypes.STRING, allowNull: false },
  attribute_id: { type: DataTypes.INTEGER, allowNull: true },
  created_at: { type: DataTypes.DATE, allowNull: true },
  updated_at: { type: DataTypes.DATE, allowNull: true },
  deleted_at: { type: DataTypes.DATE, allowNull: true },
}, {
  tableName: 'attribute_values',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  paranoid: true,
  deletedAt: 'deleted_at',
});

export default AttributeValue;
