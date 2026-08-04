// models/RolePermission.js
import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';

const RolePermission = sequelize.define("RolePermission", {
    role_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true   
    },
    permission_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true   
    }
}, {
    tableName: "role_has_permissions",
    timestamps: false,
    freezeTableName: true
});

RolePermission.associate = (models) => {
  RolePermission.belongsTo(models.Permission, { foreignKey: 'permission_id', as: 'permission' });
};

export default RolePermission;