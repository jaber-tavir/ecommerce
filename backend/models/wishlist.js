import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';

const Wishlist = sequelize.define('Wishlist', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    product_id: { type: DataTypes.INTEGER, allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: true, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, {
    tableName: 'wishlists',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
});

Wishlist.associate = (models) => {
    Wishlist.belongsTo(models.MainProduct, { foreignKey: 'product_id', as: 'main_product' });
    // Wishlist.belongsTo(models.User, { foreignKey: 'user_id', as: 'customer' });
   
};
export default Wishlist;
