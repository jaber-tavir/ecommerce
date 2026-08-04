import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Page = sequelize.define("Page", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    type: { type: DataTypes.STRING(50), allowNull: false },
    title: { type: DataTypes.STRING(255), allowNull: true },
    slug: { type: DataTypes.STRING(255), allowNull: true },
    content: { type: DataTypes.TEXT("long"), allowNull: true },
    meta_title: { type: DataTypes.TEXT, allowNull: true },
    meta_description: { type: DataTypes.STRING(1000), allowNull: true },
    keywords: { type: DataTypes.STRING(1000), allowNull: true },
    meta_image: { type: DataTypes.STRING(255), allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, {
    tableName: "pages",
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
});

Page.associate = (models) => {
  Page.hasMany(models.PageTranslation, { foreignKey: 'page_id', as: 'translations' });
};

export default Page;
