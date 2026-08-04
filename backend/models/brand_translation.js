import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const BrandTranslation = sequelize.define('BrandTranslation', {
  name: { type: DataTypes.STRING, allowNull: false },
  lang: { type: DataTypes.STRING, allowNull: true },
  brand_id: { // foreign key
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'brands', // table name
      key: 'id',
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  }
}, {
  tableName: 'brand_translations',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

BrandTranslation.associate = (models) => {
    BrandTranslation.belongsTo(models.Brand, { foreignKey: 'brand_id', as: 'brand' });
};

export default BrandTranslation;
