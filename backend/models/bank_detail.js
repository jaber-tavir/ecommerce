import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const BankDetail = sequelize.define("BankDetail", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true, // MySQL needs AUTO_INCREMENT for PK
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    bank_name: {
        type: DataTypes.STRING(200),
        allowNull: false,
    },
    account_holder_name: {
        type: DataTypes.STRING(200),
        allowNull: false,
    },
    branch_name: {
        type: DataTypes.STRING(200),
        allowNull: false,
    },
    account_no: {
        type: DataTypes.STRING(200),
        allowNull: false,
    },
    routing_no: {
        type: DataTypes.STRING(200),
        allowNull: false,
    },
    swift_code: {
        type: DataTypes.STRING(200),
        allowNull: true,
    },
    address: {
        type: DataTypes.TEXT("medium"), // mediumtext in MySQL
        allowNull: true,
    },
    set_primary: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: 0
    },
    created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    },
    updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    },

}, {
    tableName: "bank_details",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
});

BankDetail.associate = (models) => {
    BankDetail.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
};

export default BankDetail;
