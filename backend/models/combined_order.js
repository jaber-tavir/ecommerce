import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const CombinedOrder = sequelize.define('CombinedOrder', {
  shipping_address: { type: DataTypes.TEXT, allowNull: true },
  grand_total: { type: DataTypes.DECIMAL(20,2), allowNull: true, defaultValue: 0 },
  user_id: { // foreign key
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users', // table name
      key: 'id',
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  }
}, {
  tableName: 'combined_orders',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

export default CombinedOrder;
