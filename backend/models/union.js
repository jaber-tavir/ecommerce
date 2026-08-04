import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Union = sequelize.define('Union', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true }, // check type
  name: { type: DataTypes.STRING, allowNull: false, unique: true },
  bn_name: { type: DataTypes.STRING, allowNull: false, unique: true },
  url: { type: DataTypes.STRING, allowNull: false, unique: true }, // ✅ must exist
  upazilla_id: { // foreign key
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'upazillas', // table name
      key: 'id',
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  }
}, {
  tableName: 'unions',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

Union.associate = (models) => {
  Union.belongsTo(models.Upazilla, { foreignKey: 'upazilla_id', as: 'upazilla' });
};
export default Union;
