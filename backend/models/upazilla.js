import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Upazilla = sequelize.define('Upazilla', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true }, // check type
  name: { type: DataTypes.STRING, allowNull: false, unique: true },
  bn_name: { type: DataTypes.STRING, allowNull: false, unique: true },
  url: { type: DataTypes.STRING, allowNull: false, unique: true }, // ✅ must exist
  district_id: { // foreign key
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'districts', // table name
      key: 'id',
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  }
}, {
  tableName: 'upazillas',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

Upazilla.associate = (models) => {
  Upazilla.belongsTo(models.District, { foreignKey: 'district_id', as: 'district' });
  Upazilla.hasMany(models.Union, { foreignKey: 'upazilla_id', as: 'unions' });
};

export default Upazilla;
