import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, autoIncrement: true, primaryKey: true },
  user_type: { type: DataTypes.STRING, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  first_name: { type: DataTypes.STRING, allowNull: true },
  last_name: { type: DataTypes.STRING, allowNull: true },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  photo: { type: DataTypes.STRING, allowNull: true },
  phone_verified_at: { type: DataTypes.DATE, allowNull: true },
  address: { type: DataTypes.STRING, allowNull: true },
  phone: { type: DataTypes.STRING, allowNull: true },
  division_id: { type: DataTypes.INTEGER, allowNull: true },
  district_id: { type: DataTypes.INTEGER, allowNull: true },
  upazilla_id: { type: DataTypes.INTEGER, allowNull: true },
  union_id: { type: DataTypes.INTEGER, allowNull: true },
  role_id: { type: DataTypes.INTEGER, allowNull: true },
  email_verified_at: { type: DataTypes.DATE, allowNull: true },
  remember_token: { type: DataTypes.TEXT, allowNull: true },
  api_token: { type: DataTypes.TEXT, allowNull: true },
  company_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  membership_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  member_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  support_pin: { type: DataTypes.TEXT, allowNull: true },
  status: { type: DataTypes.ENUM('active', 'inactive', 'blocked', 'banned'), allowNull: false, defaultValue: 'inactive' },
  created_at: { type: DataTypes.DATE, allowNull: true },
  updated_at: { type: DataTypes.DATE, allowNull: true },
  deleted_at: { type: DataTypes.DATE, allowNull: true },
}, {
  tableName: 'users',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  paranoid: true, // enables soft deletes using deleted_at
  deletedAt: 'deleted_at',
  
  defaultScope: {
    attributes: {
      exclude: ['password', 'remember_token', 'api_token', 'support_pin']
    }
  },

  
  scopes: {
    withSecret: {
      attributes: {}
    }
  }
});

User.associate = (models) => {
  User.belongsTo(models.Division, { foreignKey: 'division_id', as: 'division' });
  User.belongsTo(models.District, { foreignKey: 'district_id', as: 'district' });
  User.belongsTo(models.Upazilla, { foreignKey: 'upazilla_id', as: 'upazilla' });
  User.belongsTo(models.Union, { foreignKey: 'union_id', as: 'union' });
  User.hasOne(models.Seller, { foreignKey: 'user_id', as: 'seller' });
  User.hasOne(models.Shop, { foreignKey: 'user_id', as: 'shop', constraints: false });
  User.hasMany(models.BankDetail, { foreignKey: 'user_id', as: "bank_details" });
  User.hasMany(models.Address, { as: 'addresses', foreignKey: 'user_id' });
  User.hasMany(models.Wishlist, { as: 'wishlists', foreignKey: 'user_id' });
  User.hasMany(models.Product, { as: 'products', foreignKey: 'user_id' });
  User.belongsTo(models.Role, { foreignKey: 'role_id', as: 'role' });
};

export default User;
