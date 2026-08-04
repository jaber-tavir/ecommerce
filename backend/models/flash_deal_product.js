import { sequelize } from "../config/db.js"; // adjust to your Sequelize instance
import { DataTypes } from "sequelize";


const FlashDealProduct = sequelize.define("FlashDealProduct", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true, // usually IDs are auto increment
  },
  flash_deal_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  product_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  discount: {
    type: DataTypes.DOUBLE(20, 2),
    defaultValue: 0.0,
  },
  discount_type: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: "flash_deal_products",
  timestamps: false, // disable Sequelize auto timestamps since you have your own
});

FlashDealProduct.associate = (models) => {
  FlashDealProduct.belongsTo(models.FlashDeal, { foreignKey: 'flash_deal_id', as: 'flash' });
  FlashDealProduct.belongsTo(models.Product, { foreignKey: 'product_id', as: 'flashDealProduct' });
};

export default FlashDealProduct;
