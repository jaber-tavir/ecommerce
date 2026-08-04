import { sequelize } from "../config/db.js"; // adjust to your Sequelize instance
import { DataTypes } from "sequelize";

const ProductStock = sequelize.define(
  "ProductStock",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true, // usually id is auto increment
    },
    item_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    stock: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    member_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    company_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    created_by: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, comment: 'User ID' },
    updated_by: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, comment: 'User ID' },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "stocks",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

ProductStock.associate = (models) => {
    ProductStock.belongsTo(models.Item, { foreignKey: 'item_id', as: 'item' });
};

export default ProductStock;
