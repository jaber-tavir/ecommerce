import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";


const Address = sequelize.define("Address", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  shipping_name: { type: DataTypes.TEXT, allowNull: true },
  address: { type: DataTypes.STRING(255), allowNull: true },
  shipping_city: { type: DataTypes.STRING(255), allowNull: true },
  shipping_country: { type: DataTypes.STRING(255), allowNull: true },
  country_id: { type: DataTypes.INTEGER, allowNull: true },
  state_id: { type: DataTypes.INTEGER, allowNull: true },
  city_id: { type: DataTypes.INTEGER, allowNull: true },
  longitude: { type: DataTypes.FLOAT(17, 15), allowNull: true },
  latitude: { type: DataTypes.FLOAT(17, 15), allowNull: true },
  postal_code: { type: DataTypes.STRING(255), allowNull: true },
  phone: { type: DataTypes.STRING(255), allowNull: true },
  set_default: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  contact_person: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  type: {
    type: DataTypes.ENUM("warehouse", "return", "default"),
    allowNull: false,
    defaultValue: "default",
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
}, {
  tableName: "addresses",
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

Address.associate = (models) => {
  Address.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  Address.belongsTo(models.Division, { foreignKey: 'division_id', as: 'division' });
  Address.belongsTo(models.District, { foreignKey: 'district_id', as: 'district' });
  Address.belongsTo(models.Upazilla, { foreignKey: 'upazilla_id', as: 'upazilla' });
  Address.belongsTo(models.Union, { foreignKey: 'union_id', as: 'union' });
  Address.belongsTo(models.Country, { foreignKey: 'country_id', as: 'country' });
  Address.belongsTo(models.City, { foreignKey: 'city_id', as: 'city' });
  Address.belongsTo(models.State, { foreignKey: 'state_id', as: 'state' });
};

export default Address;
