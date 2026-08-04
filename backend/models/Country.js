import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Country = sequelize.define('Country', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true }, // check type
    name: { type: DataTypes.STRING, allowNull: false },
    code: { type: DataTypes.STRING, allowNull: false },
    zone_id: { type: DataTypes.INTEGER, allowNull: true, },
    status: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
    },
    updated_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
    },
    deleted_at: { type: DataTypes.DATE, allowNull: true },
}, {
    tableName: 'countries',
    timestamps: true,
    paranoid: true, // enables soft delete support if you want Sequelize to handle deleted_at automatically
    deletedAt: 'deleted_at',
    createdAt: 'created_at',
    updatedAt: 'updated_at',
});

export default Country;
