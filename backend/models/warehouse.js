import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Warehouse = sequelize.define(
  "Warehouse",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    title: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
    },

    contact_person: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    phone: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },

    country_id: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    state_id: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    city_id: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    postal_code: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    status: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },

    address: {
      type: DataTypes.STRING(255),
      allowNull: true,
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
  },
  {
    tableName: "warehouses",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",

    // 👇 Soft delete config
    paranoid: true,
    deletedAt: "deleted_at",
  }
);

Warehouse.associate = (models) => {

  Warehouse.belongsTo(models.Country, {
    foreignKey: "country_id",
    as: "country",
  });
  Warehouse.belongsTo(models.City, {
    foreignKey: "city_id",
    as: "city",
  });

  Warehouse.belongsTo(models.State, {
    foreignKey: "state_id",
    as: "state",
  });
  
   Warehouse.belongsTo(models.User, {
    foreignKey: "user_id",
    as: "user",
  });
};

export default Warehouse;
