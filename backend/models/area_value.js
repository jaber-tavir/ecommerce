import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js"; // or "import sequelize from ..." if default export

const AreaValue = sequelize.define("AreaValue", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  area_id: { type: DataTypes.INTEGER, allowNull: false },
  district_id: { type: DataTypes.INTEGER, allowNull: true },
  state_id: { type: DataTypes.INTEGER, allowNull: true },
  created_at: { type: DataTypes.DATE, allowNull: true, defaultValue: DataTypes.NOW },
  updated_at: { type: DataTypes.DATE, allowNull: true, defaultValue: DataTypes.NOW },
}, {
  tableName: "area_values",
  timestamps: true,
  createdAt: "created_at",
  updatedAt: "updated_at",
});

AreaValue.associate = (models) => {
  AreaValue.belongsTo(models.Area, { foreignKey: "area_id", as: "area" });
  AreaValue.belongsTo(models.District, { foreignKey: "district_id", as: "district" });
  AreaValue.belongsTo(models.State, { foreignKey: "state_id", as: "state" });
};

export default AreaValue;
