import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";


const Order = sequelize.define('Order', {
  shipping_address: { type: DataTypes.TEXT, allowNull: true },
  additional_info: { type: DataTypes.TEXT, allowNull: true },
  shipping_type: { type: DataTypes.STRING, allowNull: true },
  order_from: { type: DataTypes.STRING, allowNull: true, defaultValue: "web" },
  pickup_point_id: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 0 },
  carrier_id: { type: DataTypes.INTEGER, allowNull: true },
  delivery_status: { type: DataTypes.STRING, allowNull: true, defaultValue: "pending" },
  payment_type: { type: DataTypes.STRING, allowNull: true },
  manual_payment: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 0 },
  manual_payment_data: { type: DataTypes.TEXT, allowNull: true },
  payment_status: { type: DataTypes.STRING, allowNull: true, defaultValue: "unpaid" },
  payment_details: { type: DataTypes.TEXT, allowNull: true },
  grand_total: { type: DataTypes.DECIMAL(20, 2), allowNull: true, defaultValue: 0 },
  coupon_discount: { type: DataTypes.DECIMAL(20, 2), allowNull: true, defaultValue: 0 },
  code: { type: DataTypes.TEXT, allowNull: true },
  tracking_code: { type: DataTypes.STRING, allowNull: true },
  date: { type: DataTypes.INTEGER, allowNull: true },
  viewed: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 0 },
  delivery_viewed: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 1 },
  payment_status_viewed: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 1 },
  commission_calculated: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 0 },
  notified: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 0 },
  delivered_date: { type: DataTypes.DATE, allowNull: true },
  combined_order_id: { type: DataTypes.INTEGER, allowNull: true },
  guest_id: { type: DataTypes.TEXT, allowNull: true },
  user_id: { type: DataTypes.INTEGER, allowNull: true },
  shipping_amount: {
    type: DataTypes.DOUBLE(20, 2),
    allowNull: true,
    defaultValue: 0.0,
  },
  sub_total: {
    type: DataTypes.DOUBLE(20, 2),
    allowNull: false,
    defaultValue: 0.0,
  },
  division_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  district_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  upazilla_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  union_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  order_token: {
    type: DataTypes.TEXT,
    allowNull: true,
  },

  payment_session_id:{type: DataTypes.TEXT,  allowNull: true},
  paypal_order_id:{type: DataTypes.TEXT,  allowNull: true},
  paypal_capture_id:{type: DataTypes.TEXT,  allowNull: true},
  delivery_type: {type: DataTypes.TEXT,  allowNull: true},
  user_warehouse_id:{type: DataTypes.TEXT,  allowNull: true},
  admin_warehouse_id:{type: DataTypes.TEXT,  allowNull: true},
  
  seller_id: { // foreign key
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'sellers', // table name
      key: 'id',
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  }
}, {
  tableName: 'orders',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

Order.associate = (models) => {
  Order.hasOne(models.User, { foreignKey: 'id', sourceKey: 'user_id', as: 'customer', constraints: false });
  Order.hasOne(models.AssignDeliveryRider, { foreignKey: 'order_id', as: 'assign_delivery_rider' });
  Order.hasOne(models.User, { foreignKey: 'id', sourceKey: 'seller_id', as: 'seller', constraints: false });
  Order.hasMany(models.OrderDetail, { foreignKey: 'order_id', as: 'order_details' });
  // Order.hasMany(models.Order, { foreignKey: 'order_id', as: 'order_details' });
  Order.belongsTo(models.Warehouse, { foreignKey: 'admin_warehouse_id', as: 'admin_warehouse' });
  Order.belongsTo(models.Warehouse, { foreignKey: 'user_warehouse_id', as: 'user_warehouse' });
 
};
export default Order;
