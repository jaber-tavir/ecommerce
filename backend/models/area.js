import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Area = sequelize.define("Area", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    title: { type: DataTypes.STRING, allowNull: false },
    price: { type: DataTypes.DOUBLE(20, 2), allowNull: false },
    extra_price: { type: DataTypes.DOUBLE(20, 2), allowNull: false },
    after_weight: { type: DataTypes.DOUBLE(20, 2), allowNull: false },
    division_id: { type: DataTypes.INTEGER, allowNull: true },
    country_id: { type: DataTypes.INTEGER, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: true, defaultValue: DataTypes.NOW, },
    updated_at: { type: DataTypes.DATE, allowNull: true, defaultValue: DataTypes.NOW, },
}, {
    tableName: "areas",
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
});

Area.associate = (models) => {
    Area.belongsTo(models.User, { foreignKey: "user_id", as: "user" });
    Area.belongsTo(models.Division, { foreignKey: "division_id", as: "division" });
    Area.belongsTo(models.Country, { foreignKey: "country_id", as: "country" });
    Area.hasMany(models.AreaValue, { foreignKey: "area_id", as: "area_values" });
};

export default Area;
