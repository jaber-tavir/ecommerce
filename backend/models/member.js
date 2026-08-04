import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Member = sequelize.define('Member', {
    id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, autoIncrement: true, primaryKey: true },
    member_code: { type: DataTypes.STRING(12), allowNull: false },
    api_access_key: { type: DataTypes.STRING(40), allowNull: false },
    status: { type: DataTypes.ENUM('active', 'inactive', 'block'), allowNull: false, defaultValue: 'active' },
    membership_id: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: false },
    country_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    expire_date: { type: DataTypes.DATE, allowNull: false },
    created_by: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    updated_by: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    deleted_at: { type: DataTypes.DATE, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: true },
    updated_at: { type: DataTypes.DATE, allowNull: true },
}, {
    tableName: 'members',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    paranoid: true,
    deletedAt: 'deleted_at',
});

export default Member;
