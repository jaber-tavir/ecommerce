import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const SellerWithdrawRequest = sequelize.define("SellerWithdrawRequest", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: true },
    amount: { type: DataTypes.DOUBLE(20, 2), allowNull: true },
    message: { type: DataTypes.TEXT("long"), allowNull: true },
    status: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 0 },
    viewed: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 0 },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, {
    tableName: "seller_withdraw_requests",
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
});

SellerWithdrawRequest.associate = (models) => {
    SellerWithdrawRequest.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
};

export default SellerWithdrawRequest;
