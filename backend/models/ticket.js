import { DataTypes } from "sequelize";
import {sequelize} from "../config/db.js";

const Ticket = sequelize.define(
  "Ticket",
  {
    id: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true },
    code: { type: DataTypes.BIGINT, allowNull: false },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    subject: { type: DataTypes.STRING(255), allowNull: false },
    priority: { type: DataTypes.STRING(20), allowNull: false, defaultValue: "Low" },
    details: { type: DataTypes.TEXT("long"), allowNull: true },
    files: { type: DataTypes.TEXT("long"), allowNull: true },
    status: { type: DataTypes.STRING(10), allowNull: false, defaultValue: "pending" },
    viewed: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    client_viewed: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    tableName: "tickets",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

Ticket.associate = (models) => {
  Ticket.hasMany(models.TicketReply, { foreignKey: 'ticket_id', as: 'ticketReplies' });
  Ticket.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
};

export default Ticket;
