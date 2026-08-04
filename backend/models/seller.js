import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Seller = sequelize.define('Seller', {
  business_name: { type: DataTypes.STRING, allowNull: false },
  rating: { type: DataTypes.DECIMAL(3, 2), allowNull: true, defaultValue: 0 },
  num_of_reviews: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 0 },
  num_of_sale: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 0 },
  verification_status: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 0 },
  cash_on_delivery_status: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 0 },
  admin_to_pay: { type: DataTypes.DECIMAL(20, 2), allowNull: true, defaultValue: 0 },
  bank_name: { type: DataTypes.STRING, allowNull: true },
  bank_acc_name: { type: DataTypes.STRING, allowNull: true },
  bank_acc_no: { type: DataTypes.STRING, allowNull: true },
  bank_routing_no: { type: DataTypes.INTEGER, allowNull: true },
  bank_payment_status: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 0 },
  business_type: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  licence_number: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  tax_number: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  nid: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  vat: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  address: {
    type: DataTypes.STRING,
    allowNull: true,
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
  user_id: { // foreign key
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users', // table name
      key: 'id',
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  }
}, {
  tableName: 'sellers',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

Seller.associate = (models) => {
  Seller.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  Seller.belongsTo(models.Division, { foreignKey: 'division_id', as: 'division' });
  Seller.belongsTo(models.District, { foreignKey: 'district_id', as: 'district' });
  Seller.belongsTo(models.Upazilla, { foreignKey: 'upazilla_id', as: 'upazilla' });
  Seller.belongsTo(models.Union, { foreignKey: 'union_id', as: 'union' });
};

export default Seller;
