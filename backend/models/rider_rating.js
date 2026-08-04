import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const RiderRating = sequelize.define('RiderRating', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  
  rider_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
   
  },

  seller_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    
  },

  customer_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
   
  },

  order_details_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  
  },

  rating: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 1,
      max: 5
    }
  },
  
  rating_from: {
    type: DataTypes.ENUM('seller', 'customer'),
    allowNull: true,
    comment: "two kind of rating here, 1.from seller, 2.from customer"
  },

  comment: {
    type: DataTypes.STRING(255),
    allowNull: true,
  }
}, {
  tableName: 'rider_ratings',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

RiderRating.associate = (models) => {
  // Rider relation
  RiderRating.belongsTo(models.User, {
    foreignKey: 'rider_id',
    as: 'rider',
    constraints: false
  });

  // Seller relation
  RiderRating.belongsTo(models.Seller, {
    foreignKey: 'seller_id',
    as: 'seller',
    constraints: false
  });

  // Customer relation
  RiderRating.belongsTo(models.User, {
    foreignKey: 'customer_id',
    as: 'customer',
    constraints: false
  });

  // OrderDetails relation
  RiderRating.belongsTo(models.OrderDetail, {
    foreignKey: 'order_details_id',
    as: 'order_detail',
    constraints: false
  });

};

export default RiderRating;