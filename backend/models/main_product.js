import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js"; // adjust path to your setup

const MainProduct = sequelize.define('MainProduct', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING(255), allowNull: false },
  company_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  deleted_at: { type: DataTypes.DATE, allowNull: true },
  created_at: { type: DataTypes.DATE, allowNull: true },
  updated_at: { type: DataTypes.DATE, allowNull: true },
}, {
  tableName: 'main_products',
  timestamps: true, 
  paranoid: true, // enables soft delete support if you want Sequelize to handle deleted_at automatically
  deletedAt: 'deleted_at',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

MainProduct.associate = (models) => {
  MainProduct.hasMany(models.Item, { foreignKey: 'main_product_id', as: 'items' });
  MainProduct.hasOne(models.Product, { foreignKey: 'main_product_id', as: 'product' });
  MainProduct.hasMany(models.Wishlist, { foreignKey: 'product_id', as: 'wishlists' });
};

export default MainProduct;
