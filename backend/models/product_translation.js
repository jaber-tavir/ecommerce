import { sequelize } from "../config/db.js"; // adjust to your Sequelize instance
import { DataTypes } from "sequelize";

const ProductTranslation = sequelize.define(
  "ProductTranslation",
  {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true, // usually ID is auto increment
    },
    product_id: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    unit: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
    },
    lang: {
      type: DataTypes.STRING(100),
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
    },
  },
  {
    tableName: "product_translations",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);
ProductTranslation.associate = (models) => {
    ProductTranslation.belongsTo(models.Product, { foreignKey: 'product_id', as: 'product' });
};
export default ProductTranslation;
