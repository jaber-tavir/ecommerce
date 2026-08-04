import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';

const SellerPackage = sequelize.define('SellerPackage', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    name: { type: DataTypes.STRING(255), allowNull: true },
    amount: { type: DataTypes.DOUBLE(11, 2), allowNull: false, defaultValue: 0.0 },
    commission: { type: DataTypes.DOUBLE(15, 2), allowNull: false },
    product_upload_limit: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    logo: { type: DataTypes.STRING(255), allowNull: true },
    duration: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    created_at: { type: DataTypes.DATE, allowNull: true, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    deleted_at: { type: DataTypes.DATE, allowNull: true }
}, {
    tableName: 'seller_packages',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    paranoid: true, // enables soft deletes using deleted_at
    deletedAt: 'deleted_at',
});

export default SellerPackage;
