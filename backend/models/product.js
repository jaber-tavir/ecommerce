import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js"; // adjust the path to your DB config

const Product = sequelize.define('Product', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  main_product_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
  member_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  company_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  name: { type: DataTypes.STRING(200), allowNull: false },
  added_by: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'admin' },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  category_id: { type: DataTypes.INTEGER, allowNull: false },
  brand_id: { type: DataTypes.INTEGER, allowNull: true },
  photos: { type: DataTypes.STRING(2000), allowNull: true },
  thumbnail_img: { type: DataTypes.STRING(100), allowNull: true },
  video_provider: { type: DataTypes.STRING(20), allowNull: true },
  video_link: { type: DataTypes.STRING(200), allowNull: true },
  tags: { type: DataTypes.STRING(500), allowNull: true },
  description: { type: DataTypes.TEXT('long'), allowNull: true },
  unit_price: { type: DataTypes.DOUBLE(20, 2), allowNull: false },
  purchase_price: { type: DataTypes.DOUBLE(20, 2), allowNull: true },
  variant_product: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  attributes: { type: DataTypes.STRING(1000), allowNull: false, defaultValue: '[]' },
  choice_options: { type: DataTypes.TEXT('medium'), allowNull: true },
  colors: { type: DataTypes.TEXT('medium'), allowNull: true },
  variations: { type: DataTypes.TEXT, allowNull: true },
  todays_deal: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  published: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  approved: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  stock_visibility_state: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'quantity' },
  cash_on_delivery: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, comment: '1 = On, 0 = Off' },
  featured: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  seller_featured: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  current_stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  unit: { type: DataTypes.STRING(20), allowNull: true },
  weight: { type: DataTypes.DOUBLE(8, 2), allowNull: false, defaultValue: 0.00 },
  min_qty: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  low_stock_quantity: { type: DataTypes.INTEGER, allowNull: true },
  discount: { type: DataTypes.DOUBLE(20, 2), allowNull: false, defaultValue: 0.00 },
  discount_type: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'amount' },
  discount_start_date: { type: DataTypes.INTEGER, allowNull: true },
  discount_end_date: { type: DataTypes.INTEGER, allowNull: true },
  tax: { type: DataTypes.DOUBLE(20, 2), allowNull: true },
  tax_type: { type: DataTypes.STRING(10), allowNull: true },
  shipping_type: { type: DataTypes.STRING(20), allowNull: true, defaultValue: 'flat_rate' },
  shipping_cost: { type: DataTypes.DOUBLE(20, 2), allowNull: false, defaultValue: 0.00 },
  is_quantity_multiplied: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, comment: '1 = Multiplied with shipping cost' },
  est_shipping_days: { type: DataTypes.INTEGER, allowNull: true },
  num_of_sale: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  meta_title: { type: DataTypes.TEXT('medium'), allowNull: true },
  meta_description: { type: DataTypes.TEXT('long'), allowNull: true },
  meta_img: { type: DataTypes.STRING(255), allowNull: true },
  pdf: { type: DataTypes.STRING(255), allowNull: true },
  slug: { type: DataTypes.TEXT('medium'), allowNull: false },
  refundable: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  refund_note_id: { type: DataTypes.BIGINT, allowNull: true },
  rating: { type: DataTypes.DOUBLE(8, 2), allowNull: false, defaultValue: 0.00 },
  barcode: { type: DataTypes.STRING(255), allowNull: true },
  digital: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  auction_product: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  wholesale_product: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  has_warranty: { type: DataTypes.TINYINT, allowNull: false, defaultValue: 0 },
  warranty_id: { type: DataTypes.INTEGER, allowNull: true },
  warranty_note_id: { type: DataTypes.INTEGER, allowNull: true },
  created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  seller_price: { type: DataTypes.DECIMAL(20, 2), allowNull: true },
  code: { type: DataTypes.TEXT, allowNull: true },
  sub_category_id: { type: DataTypes.INTEGER, allowNull: true },
  child_category_id: { type: DataTypes.INTEGER, allowNull: true },
  stock_clearance: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 0 },
  embeddings: { type: DataTypes.JSON, allowNull: true }, 
  deleted_at: { type: DataTypes.DATE, allowNull: true },
}, {
  tableName: "products",
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
  paranoid: true, // enables soft deletes using deleted_at
  deletedAt: 'deleted_at',
});
Product.associate = (models) => {
  Product.hasMany(models.ProductTranslation, { foreignKey: 'product_id', as: 'translations' });
  Product.hasOne(models.FlashDealProduct, { foreignKey: 'product_id', as: 'flashDeal' });
  Product.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  Product.belongsTo(models.Category, { foreignKey: 'category_id', as: 'category' });
  Product.belongsTo(models.Category, { foreignKey: 'sub_category_id', as: 'sub_category' });
  Product.belongsTo(models.Category, { foreignKey: 'child_category_id', as: 'child_category' });
  Product.belongsTo(models.Brand, { foreignKey: 'brand_id', as: 'brand' });
  Product.hasMany(models.Review, { foreignKey: 'product_id', as: 'reviews' });
  Product.hasMany(models.Wishlist, { foreignKey: 'product_id', as: 'wishlists' });
};
export default Product;
