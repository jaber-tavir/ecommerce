import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Payment = sequelize.define("Payment", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    seller_id: { type: DataTypes.INTEGER, allowNull: false },
    amount: { type: DataTypes.DOUBLE(20, 2), allowNull: false, defaultValue: 0.00 },
    payment_details: { type: DataTypes.TEXT('long') },
    payment_method: { type: DataTypes.STRING },
    txn_code: { type: DataTypes.STRING(100) },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, {
    tableName: "payments",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at"
});

Payment.associate = (models) => {
    Payment.belongsTo(models.User, { foreignKey: 'seller_id', as: 'user' });
};

export default Payment;
