import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Membership = sequelize.define('Membership', {
    id: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: false, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    display_text: { type: DataTypes.STRING(100), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    price: { type: DataTypes.DOUBLE, allowNull: false },
    discount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    discount_type: { type: DataTypes.ENUM('Percentage','Fixed','None'), allowNull: false, defaultValue: 'None' },
    time_period: { type: DataTypes.INTEGER, allowNull: false, comment: 'Half year/Yearly count' },
    status: { type: DataTypes.ENUM('active','inactive'), allowNull: false, defaultValue: 'active' },
    created_at: { type: DataTypes.DATE, allowNull: true },
    updated_at: { type: DataTypes.DATE, allowNull: true },
    total_users: { type: DataTypes.INTEGER, allowNull: true, comment: 'Total number of user can use' },
    created_by: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    updated_by: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    deleted_at: { type: DataTypes.DATE, allowNull: true },
  }, {
    tableName: 'memberships',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    paranoid: true,
    deletedAt: 'deleted_at',
  });

export default Membership;
