import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';

const SellerPackagePaymentHistory = sequelize.define('SellerPackagePaymentHistory', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  seller_package_id: { type: DataTypes.INTEGER, allowNull: false },
  amount: { type: DataTypes.DOUBLE(20, 2), allowNull: false, defaultValue: 0.0 },
  payment_method: { type: DataTypes.STRING(255), allowNull: false },
  payment_details: { type: DataTypes.TEXT('long'), allowNull: true },
  approval: { type: DataTypes.INTEGER, allowNull: false },
  offline_payment: { type: DataTypes.INTEGER, allowNull: false, comment: '1=offline payment, 2=online payment' },
  reciept: { type: DataTypes.STRING(150), allowNull: true },
  transaction_id: { type: DataTypes.STRING(255), allowNull: true },
  product_upload_limit: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 0 },
  commission: { type: DataTypes.DOUBLE(20, 2), allowNull: true, defaultValue: 0.0 },
  duration: { type: DataTypes.STRING(100), allowNull: true },
  created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  payment_session_id:{type: DataTypes.TEXT,  allowNull: true},
  order_from:{type: DataTypes.STRING(5),  allowNull: false, defaultValue: "web"},
}, {
  tableName: 'seller_package_payment_history',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

SellerPackagePaymentHistory.associate = (models) => {
  SellerPackagePaymentHistory.belongsTo(models.SellerPackage, { foreignKey: 'seller_package_id', as: 'seller_package' });
  SellerPackagePaymentHistory.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
};

export default SellerPackagePaymentHistory;
