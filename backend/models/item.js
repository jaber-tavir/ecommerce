import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js"; // adjust path if needed

const Item = sequelize.define('Item', {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    item_name: { type: DataTypes.STRING(255), allowNull: false },
    category_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    unit: { type: DataTypes.STRING(10), allowNull: false },
    warranty: { type: DataTypes.DOUBLE, allowNull: true },
    product_image: { type: DataTypes.STRING(255), allowNull: true },
    description: { type: DataTypes.STRING(4000), allowNull: true },
    status: { type: DataTypes.ENUM('active', 'inactive'), allowNull: false },
    skuCode: { type: DataTypes.STRING(255), allowNull: true },
    productCode: { type: DataTypes.STRING(255), allowNull: true },
    vat: { type: DataTypes.DOUBLE, allowNull: true },
    price: { type: DataTypes.DOUBLE, allowNull: false },
    seller_price: { type: DataTypes.DOUBLE, allowNull: true },
    guarantee: { type: DataTypes.INTEGER, allowNull: true },
    trade_price: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
    pack_qty: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
    free_qty: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
    tp_rate: { type: DataTypes.STRING(255), allowNull: true, comment: 'whole sale price' },
    point: { type: DataTypes.STRING(255), allowNull: true },
    purchase_price: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
    is_service: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    is_rental_product: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    is_manufacture: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    alert_qty: { type: DataTypes.DOUBLE, allowNull: true },
    price_code: { type: DataTypes.STRING(10), allowNull: true },
    barcode_price_tag: { type: DataTypes.STRING(255), allowNull: true },
    is_repair_item: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    main_product_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
    brand_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    member_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    company_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    created_by: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, comment: 'User ID' },
    updated_by: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: true },
    updated_at: { type: DataTypes.DATE, allowNull: true },
    deleted_at: { type: DataTypes.DATE, allowNull: true },
    is_postpaid_product: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    starting_sale_reading: { type: DataTypes.DOUBLE, allowNull: true },
    is_expirable: { type: DataTypes.TINYINT, allowNull: true },
    product_tax: { type: DataTypes.DOUBLE(8, 2), allowNull: true },
    is_testable: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    is_ecom: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, comment: 'is ecommerce product if 0=>no,1=>yes' },
    min_qty: { type: DataTypes.DOUBLE, allowNull: false },
    badge_no: { type: DataTypes.STRING(255), allowNull: true },
    badge_mfd: { type: DataTypes.STRING(255), allowNull: true },
    badge_exp: { type: DataTypes.STRING(255), allowNull: true },
    warehouse_stocks: { type: DataTypes.STRING(255), allowNull: true },
    added_by: { type: DataTypes.STRING(255), allowNull: false, defaultValue: 'admin' },
}, {
    tableName: "items",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    paranoid: true, // enables soft deletes using deleted_at
    deletedAt: 'deleted_at',
});

// Associations
Item.associate = (models) => {
  Item.hasOne(models.ProductStock, { foreignKey: 'item_id', as: 'stock' });
  Item.hasMany(models.StockReport, { foreignKey: 'item_id', as: 'stockReports' });
  Item.belongsTo(models.MainProduct, { foreignKey: 'main_product_id', as: 'mainProduct' });
};
export default Item;
