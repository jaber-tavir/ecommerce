import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const District = sequelize.define('District', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true }, // check type
  name: { type: DataTypes.STRING, allowNull: false, unique: true },
  bn_name: { type: DataTypes.STRING, allowNull: false, unique: true },
  url: { type: DataTypes.STRING, allowNull: false, unique: true }, // ✅ must exist
  lat: { type: DataTypes.STRING, allowNull: false }, // ✅ must exist
  lon: { type: DataTypes.STRING, allowNull: false }, // ✅ must exist
  division_id: { // foreign key
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'divisions', // table name
      key: 'id',
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  }
}, {
  tableName: 'districts',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

District.associate = (models) => {
  District.belongsTo(models.Division, { foreignKey: 'division_id', as: 'division' });
  District.hasMany(models.Upazilla, { foreignKey: 'district_id', as: 'upazillas' });
};
export default District;
