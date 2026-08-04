import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Category = sequelize.define('Category', {
  name: { type: DataTypes.STRING, allowNull: false },
  banner: { type: DataTypes.STRING, allowNull: true },
  level: { type: DataTypes.INTEGER, allowNull: true },
  slug: { type: DataTypes.STRING, allowNull: false,unique:true }, // ✅ must exist
  parent_id: { type: DataTypes.BOOLEAN, allowNull: true, defaultValue: 0 }, // optional
  featured: { type: DataTypes.BOOLEAN, allowNull: true, defaultValue: 0 }, // optional
  meta_title: { type: DataTypes.STRING, allowNull: true }, // optional
  meta_description: { type: DataTypes.STRING, allowNull: true },
  created_at: { type: DataTypes.DATE, allowNull: true },
  updated_at: { type: DataTypes.DATE, allowNull: true },
  deleted_at: { type: DataTypes.DATE, allowNull: true },
}, {
  tableName: 'categories',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  paranoid: true,
  deletedAt: 'deleted_at',
});

Category.associate = (models) => {
    Category.hasMany(models.CategoryTranslation, { foreignKey: 'category_id', as: 'translations' });
    Category.hasMany(models.Category, { foreignKey: 'parent_id', as: 'sub_categories' });
    Category.hasMany(models.Category, { foreignKey: 'parent_id', as: 'child_categories' });
};

export default Category;
