import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const CategoryTranslation = sequelize.define('CategoryTranslation', {
  name: { type: DataTypes.STRING, allowNull: false },
  lang: { type: DataTypes.STRING, allowNull: true },
  category_id: { // foreign key
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'categories', // table name
      key: 'id',
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  }
}, {
  tableName: 'category_translations',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

CategoryTranslation.associate = (models) => {
    CategoryTranslation.belongsTo(models.Category, { foreignKey: 'category_id', as: 'category' });
};

export default CategoryTranslation;
