import { DataTypes } from "sequelize";
import {sequelize} from "../config/db.js";

const Blog = sequelize.define("Blog", {
  id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
  category_id: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING(255), allowNull: false },
  slug: { type: DataTypes.STRING(255), allowNull: false },
  short_description: { type: DataTypes.TEXT, allowNull: true },
  description: { type: DataTypes.TEXT("long"), allowNull: true },
  banner: { type: DataTypes.STRING(255), allowNull: true, defaultValue: null },
  meta_title: { type: DataTypes.STRING(255), allowNull: true, defaultValue: null },
  meta_img: { type: DataTypes.STRING(255), allowNull: true, defaultValue: null },
  meta_description: { type: DataTypes.TEXT, allowNull: true },
  meta_keywords: { type: DataTypes.TEXT, allowNull: true },
  status: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  created_at: { type: DataTypes.DATE, allowNull: true },
  updated_at: { type: DataTypes.DATE, allowNull: true },
  deleted_at: { type: DataTypes.DATE, allowNull: true }
}, {
  tableName: "blogs",
  timestamps: true,
  paranoid: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  deletedAt: "deleted_at"
});

export default Blog;
