import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';

const SellerPackagePayment = sequelize.define('SellerPackagePayment', {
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
  updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, {
  tableName: 'seller_package_payments',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

SellerPackagePayment.associate = (models) => {
  SellerPackagePayment.belongsTo(models.SellerPackage, { foreignKey: 'seller_package_id', as: 'seller_package' });
  SellerPackagePayment.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
};

export default SellerPackagePayment;
