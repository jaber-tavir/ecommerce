// models/Permission.js
import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Permission = sequelize.define("Permission", {
    name: { type: DataTypes.STRING, allowNull: false },
    section: { type: DataTypes.STRING, allowNull: false },
    guard_name: { type: DataTypes.STRING, allowNull: false, defaultValue: "web" },
}, { tableName: "permissions", timestamps: false });

Permission.associate = (models) => {

    Permission.belongsToMany(models.Role, {
        through: "role_has_permissions",
        foreignKey: "permission_id",
        otherKey: "role_id",
        as: "roles"
    });
};
export default Permission;