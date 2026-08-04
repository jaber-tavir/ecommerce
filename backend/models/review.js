import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Review = sequelize.define("Review", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true, // MySQL needs AUTO_INCREMENT for PK
    },
    type: {
        type: DataTypes.STRING(10),
        allowNull: false,
        defaultValue: "real",
    },
    order_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    product_id: {
        type: DataTypes.INTEGER,
        allowNull: null,
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    seller_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    custom_reviewer_name: {
        type: DataTypes.STRING(100),
        allowNull: true,
    },
    custom_reviewer_image: {
        type: DataTypes.STRING(100),
        allowNull: true,
    },
    rating: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    comment: {
        type: DataTypes.TEXT("medium"), // mediumtext in MySQL
        allowNull: true,
    },
    photos: {
        type: DataTypes.STRING(191),
        allowNull: true,
    },
    status: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
    },
    viewed: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    created_at_is_custom: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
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
    tableName: "reviews",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
});

Review.associate = (models) => {
    Review.belongsTo(models.Product, { foreignKey: 'product_id', as: 'product' });
    Review.belongsTo(models.User, { foreignKey: 'seller_id', as: 'seller' });
    Review.belongsTo(models.User, { foreignKey: 'user_id', as: 'customer' });
    Review.hasMany(models.ReviewReply, { foreignKey: 'review_id', as: "replies" });
    Review.belongsTo(models.Order, { foreignKey: 'order_id', as: 'order' });
};

export default Review;
