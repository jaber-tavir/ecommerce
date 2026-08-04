import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const PageTranslation = sequelize.define("PageTranslation", {
    id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
    page_id: { type: DataTypes.BIGINT, allowNull: false },
    title: { type: DataTypes.STRING(255), allowNull: false },
    content: { type: DataTypes.TEXT("long"), allowNull: false },
    lang: { type: DataTypes.STRING(100), allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, {
    tableName: "page_translations",
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
});

export default PageTranslation;
