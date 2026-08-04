import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const OrderDetail = sequelize.define(
  "OrderDetail",
  {
    variation: { type: DataTypes.TEXT, allowNull: true },
    product_id: { type: DataTypes.INTEGER, allowNull: false },
    seller_id: { type: DataTypes.INTEGER, allowNull: false },
    price: { type: DataTypes.DECIMAL(20, 2), allowNull: true },
    tax: { type: DataTypes.DECIMAL(20, 2), allowNull: true, defaultValue: 0 },
    rider_assigned_date: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    received_date: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    completed_date: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    shipping_cost: {
      type: DataTypes.DECIMAL(20, 2),
      allowNull: true,
      defaultValue: 0,
    },
    quantity: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 0 },
    payment_status: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: "unpaid",
    },
    delivery_status: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: "pending",
    },
    shipping_type: { type: DataTypes.STRING, allowNull: true },
    pickup_point_id: { type: DataTypes.INTEGER, allowNull: true },
    rider_id: { type: DataTypes.INTEGER, allowNull: true },
    product_referral_code: { type: DataTypes.STRING, allowNull: true },
    earn_point: {
      type: DataTypes.DECIMAL(25, 2),
      allowNull: true,
      defaultValue: 0,
    },
    item_id: { type: DataTypes.INTEGER, allowNull: true },
    commission_calculated: {
      type: DataTypes.DOUBLE(20, 2),
      allowNull: true,
      defaultValue: 0,
    },
    delivery_type: { type: DataTypes.STRING, allowNull: true },
    user_warehouse_id: { type: DataTypes.INTEGER, allowNull: true },
    admin_warehouse_id: { type: DataTypes.INTEGER, allowNull: true },
    rider_assign_status: { type: DataTypes.INTEGER, allowNull: true },
    pickup_status: { type: DataTypes.STRING, allowNull: true },
    admin_pickup_status: { type: DataTypes.STRING, allowNull: true },
    pickup_notes: { type: DataTypes.STRING, allowNull: true },
    pickup_qty: { type: DataTypes.INTEGER, allowNull: true },

    order_id: {
      // foreign key
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: "orders", // table name
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    seller_id: {
      // foreign key
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: "sellers", // table name
        key: "id",
      },

      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
  },
  {
    tableName: "order_details",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

OrderDetail.associate = (models) => {
  OrderDetail.hasOne(models.User, {
    foreignKey: "id",
    sourceKey: "seller_id",
    as: "seller",
    constraints: false,
  });
  
 
  OrderDetail.belongsTo(models.Product, {
    foreignKey: "product_id",
    as: "product",
  });
  OrderDetail.belongsTo(models.Item, { foreignKey: "item_id", as: "item" });
  OrderDetail.belongsTo(models.Order, { foreignKey: "order_id", as: "order" });
  OrderDetail.belongsTo(models.Rider, { foreignKey: "rider_id", as: "rider" });

  OrderDetail.hasMany(models.RiderAssign, {
    foreignKey: "order_details_id",
    as: "rider_assigns",
  });

  OrderDetail.hasOne(models.RiderRating, {
    foreignKey: "order_details_id",
    as: "rider_rating",
  });

  OrderDetail.belongsTo(models.Warehouse, {
    foreignKey: "admin_warehouse_id",
    as: "admin_warehouse",
  });
  OrderDetail.belongsTo(models.Warehouse, {
    foreignKey: "user_warehouse_id",
    as: "user_warehouse",
  });
  
};

export default OrderDetail;
