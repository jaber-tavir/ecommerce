import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const ReviewReply = sequelize.define("ReviewReply", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true, // MySQL needs AUTO_INCREMENT for PK
    },
    review_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    name: {
        type: DataTypes.STRING(200),
        allowNull: true,
    },
    reply_text: {
        type: DataTypes.STRING(200),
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
    
}, {
    tableName: "review_replies",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
});

export default ReviewReply;
