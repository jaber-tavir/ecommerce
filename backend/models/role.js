// models/Role.js
import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';

const Role = sequelize.define("Role", {
    name: { type: DataTypes.STRING, unique: true, allowNull: false },
    guard_name: { type: DataTypes.STRING, allowNull: false, defaultValue: "web" },
    created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
}, { tableName: "roles", timestamps: false });

Role.associate = (models) => {
    Role.hasMany(models.RolePermission, { foreignKey: 'role_id', as: 'roles' });
    Role.belongsToMany(models.Permission, {
        through: "role_has_permissions",
        foreignKey: "role_id",
        otherKey: "permission_id",
        as: "permissions"
    });
};

export default Role;