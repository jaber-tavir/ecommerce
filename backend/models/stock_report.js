import { sequelize } from "../config/db.js"; // adjust to your Sequelize instance
import { DataTypes } from "sequelize";

const StockReport = sequelize.define(
    "StockReport",
    {
        id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
        item_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        product_code: { type: DataTypes.STRING(50), allowNull: false },
        product_name: { type: DataTypes.STRING(255), allowNull: false },
        opening_stock: { type: DataTypes.DOUBLE, allowNull: false },
        purchase_qty: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
        sale_qty: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
        purchase_return_qty: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
        sale_return_qty: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
        stock_overflow_qty: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
        date: { type: DataTypes.DATEONLY, allowNull: false },
        ProductDateID: { type: DataTypes.STRING(255), allowNull: true },
        loss_qty: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
        closing_qty: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
        product_load_qty: { type: DataTypes.DOUBLE, allowNull: true },
        rent_qty: { type: DataTypes.DOUBLE, allowNull: true },
        rent_return_qty: { type: DataTypes.DOUBLE, allowNull: true },
        company_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        created_at: { type: DataTypes.DATE, allowNull: true },
        updated_at: { type: DataTypes.DATE, allowNull: true },
        consume_qty: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 }
    },
    {
        tableName: "stock_reports",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",
    }
);

export default StockReport;
