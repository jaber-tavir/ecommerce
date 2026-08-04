import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Division = sequelize.define('Division', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true }, // check type
  name: { type: DataTypes.STRING, allowNull: false, unique: true },
  bn_name: { type: DataTypes.STRING, allowNull: false, unique: true },
  url: { type: DataTypes.STRING, allowNull: false, unique: true }, // ✅ must exist
}, {
  tableName: 'divisions',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

Division.associate = (models) => {
  Division.hasMany(models.District, { foreignKey: 'division_id', as: 'districts' });
};
export default Division;
