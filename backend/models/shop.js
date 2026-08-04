import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Shop = sequelize.define(
    "Shop",
    {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, },
        user_id: { type: DataTypes.INTEGER, allowNull: true, },
        name: { type: DataTypes.STRING(200), allowNull: true },
        logo: { type: DataTypes.STRING(255), allowNull: true },
        sliders: { type: DataTypes.TEXT("long"), allowNull: true },
        top_banner: { type: DataTypes.STRING(191), allowNull: true },
        banner_full_width_1: { type: DataTypes.STRING(191), allowNull: true },
        banner_full_width_2: { type: DataTypes.STRING(191), allowNull: true },
        banners_half_width: { type: DataTypes.STRING(191), allowNull: true },
        phone: { type: DataTypes.STRING(255), allowNull: true },
        address: { type: DataTypes.STRING(500), allowNull: true },
        rating: { type: DataTypes.DOUBLE(3, 2), allowNull: false, defaultValue: 0.0 },
        num_of_reviews: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        num_of_sale: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        verification_status: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        verification_info: { type: DataTypes.TEXT("long"), allowNull: true },
        cash_on_delivery_status: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        admin_to_pay: { type: DataTypes.DOUBLE(20, 2), allowNull: false, defaultValue: 0.0 },
        facebook: { type: DataTypes.STRING(255), allowNull: true },
        instagram: { type: DataTypes.STRING(255), allowNull: true },
        google: { type: DataTypes.STRING(255), allowNull: true },
        twitter: { type: DataTypes.STRING(255), allowNull: true },
        youtube: { type: DataTypes.STRING(255), allowNull: true },
        slug: { type: DataTypes.STRING(255), allowNull: true },
        meta_title: { type: DataTypes.STRING(255), allowNull: true },
        meta_description: { type: DataTypes.TEXT, allowNull: true },
        commission_percentage: { type: DataTypes.DOUBLE(8, 2), allowNull: false, defaultValue: 0.0 },
        thermal_printer_width: { type: DataTypes.INTEGER, allowNull: true },
        postal_code: { type: DataTypes.STRING(191), allowNull: true },
        city: { type: DataTypes.STRING(191), allowNull: true },
        country: { type: DataTypes.STRING(191), allowNull: true },
        business_name: { type: DataTypes.STRING, allowNull: true },
        business_type: { type: DataTypes.STRING, allowNull: true, },
        licence_number: { type: DataTypes.STRING, allowNull: true, },
        tax_number: { type: DataTypes.STRING, allowNull: true, },
        nid: { type: DataTypes.STRING, allowNull: true, },
        vat: { type: DataTypes.STRING, allowNull: true, },
        country_id: { type: DataTypes.BIGINT, allowNull: true },
        state_id: { type: DataTypes.BIGINT, allowNull: true },
        city_id: { type: DataTypes.BIGINT, allowNull: true },
        division_id: { type: DataTypes.INTEGER, allowNull: true },
        district_id: { type: DataTypes.INTEGER, allowNull: true },
        upazilla_id: { type: DataTypes.INTEGER, allowNull: true },
        union_id: { type: DataTypes.INTEGER, allowNull: true },
        created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
        updated_at: { type: DataTypes.DATE, allowNull: true, defaultValue: DataTypes.NOW },
        deleted_at: { type: DataTypes.DATE, allowNull: true },
    },
    {
        tableName: "shops",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",
        paranoid: true,
        deletedAt: 'deleted_at',
    }
);

Shop.associate = (models) => {
  Shop.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  Shop.belongsTo(models.Country, { foreignKey: 'country_id', as: 'countryName' });
  Shop.belongsTo(models.State, { foreignKey: 'state_id', as: 'stateName' });
  Shop.belongsTo(models.City, { foreignKey: 'city_id', as: 'cityName' });
  Shop.hasMany(models.Product, { foreignKey: 'user_id', as: "product" });
};
export default Shop;
