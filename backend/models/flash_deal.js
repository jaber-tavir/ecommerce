import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const FlashDeal = sequelize.define(
  "FlashDeal",
  {
    title: { type: DataTypes.STRING, allowNull: false },
    start_date: { type: DataTypes.DATE, allowNull: false },
    end_date: { type: DataTypes.DATE, allowNull: false },
    status: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 1 },
    featured: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 1 },
    banner: { type: DataTypes.STRING, allowNull: true },
    slug: { type: DataTypes.STRING, allowNull: true },
    background_color: { type: DataTypes.STRING, allowNull: true },
    text_color: { type: DataTypes.STRING, allowNull: true },
  },
  {
    tableName: "flash_deals",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

// Associations
FlashDeal.associate = (models) => {
  FlashDeal.hasMany(models.Item, {
    foreignKey: "main_product_id",
    as: "items",
  });
  
  FlashDeal.hasMany(models.FlashDealProduct, {
    foreignKey: "flash_deal_id",
    as: "flashDeals",
  });
};

export default FlashDeal;
