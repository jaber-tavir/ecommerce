import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const SellerRequest = sequelize.define('SellerRequest', {
  first_name: { type: DataTypes.STRING, allowNull: false },
  last_name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  phone: { type: DataTypes.STRING, allowNull: false, unique: true },
  shop_name: { type: DataTypes.STRING, allowNull: false },
  address: { type: DataTypes.STRING, allowNull: false },
  status: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 0 },
  division_id: { // foreign key
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'divisions', // table name
      key: 'id',
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  },
  district_id: { // foreign key
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'districts', // table name
      key: 'id',
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  },
  upazilla_id: { // foreign key
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'upazillas', // table name
      key: 'id',
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  },
  union_id: { // foreign key
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'unions', // table name
      key: 'id',
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  }

}, {
  tableName: 'seller_requests',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

SellerRequest.associate = (models) => {
  SellerRequest.belongsTo(models.Division, { foreignKey: 'division_id', as: 'division' });
  SellerRequest.belongsTo(models.District, { foreignKey: 'district_id', as: 'district' });
  SellerRequest.belongsTo(models.Upazilla, { foreignKey: 'upazilla_id', as: 'upazilla' });
  SellerRequest.belongsTo(models.Union, { foreignKey: 'union_id', as: 'union' });
};

export default SellerRequest;
