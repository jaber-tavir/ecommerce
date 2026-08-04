import { DataTypes } from "sequelize";
import {sequelize} from "../config/db.js";

const TicketReply = sequelize.define(
  "TicketReply",
  {
    id: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true },
    ticket_id: { type: DataTypes.BIGINT, allowNull: false },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    reply: { type: DataTypes.TEXT("long"), allowNull: true },
    files: { type: DataTypes.TEXT("long"), allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    tableName: "ticket_replies",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

TicketReply.associate = (models) => {
  TicketReply.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  TicketReply.belongsTo(models.Ticket, { foreignKey: 'ticket_id', as: 'ticket' });
};

export default TicketReply;
