import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const EmailTemplate = sequelize.define("EmailTemplate", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  receiver: { type: DataTypes.STRING(20), allowNull: false },
  identifier: { type: DataTypes.STRING(100), allowNull: false },
  email_type: { type: DataTypes.STRING(255), allowNull: false },
  subject: { type: DataTypes.STRING(255), allowNull: false },
  default_text: { type: DataTypes.TEXT, allowNull: true },
  status: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  is_status_changeable: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, comment: "1 = changeable ; 0 = non-changeable" },
  is_dafault_text_editable: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, comment: "1 = editable ; 0 = non-editable" },
  addon: { type: DataTypes.STRING(50), allowNull: true },
  created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, {
  tableName: "email_templates",
  timestamps: false,
});

export default EmailTemplate;
