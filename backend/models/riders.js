import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Rider = sequelize.define("Rider", {
  id: { 
    type: DataTypes.INTEGER, 
    primaryKey: true, 
    autoIncrement: true 
  },
  full_name: { 
    type: DataTypes.STRING(255), 
    allowNull: false 
  },
  mobile: { 
    type: DataTypes.STRING(20), 
    allowNull: false,
    unique: true
  },
  alt_mobile: { 
    type: DataTypes.STRING(20), 
    allowNull: true 
  },
  email: { 
    type: DataTypes.STRING(255), 
    allowNull: true,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  gender: { 
    type: DataTypes.ENUM('male', 'female', 'other'), 
    allowNull: true 
  },
  dob: { 
    type: DataTypes.DATEONLY, 
    allowNull: true 
  },
  joining_date: { 
    type: DataTypes.DATEONLY, 
    allowNull: true 
  },
  profile_photo: { 
    type: DataTypes.STRING(500), 
    allowNull: true,
    comment: 'Profile photo file path'
  },
  country_id: { 
    type: DataTypes.STRING(255), 
    allowNull: true 
  },
  state_id: { 
    type: DataTypes.STRING(255), 
    allowNull: true 
  },
  city_id: { 
    type: DataTypes.STRING(255), 
    allowNull: true 
  },
  post_code: { 
    type: DataTypes.STRING(20), 
    allowNull: true 
  },
  present_address: { 
    type: DataTypes.TEXT, 
    allowNull: true 
  },
  working_area: { 
    type: DataTypes.STRING(255), 
    allowNull: true 
  },
  warehouse_id: { 
    type: DataTypes.INTEGER, 
    allowNull: true 
  },
  vehicle_type: { 
    type: DataTypes.ENUM('bike', 'cycle', 'car', 'van'), 
    allowNull: true 
  },
  vehicle_number: { 
    type: DataTypes.STRING(50), 
    allowNull: true,
    unique: true
  },
  vehicle_brand: { 
    type: DataTypes.STRING(100), 
    allowNull: true 
  },
  vehicle_model: { 
    type: DataTypes.STRING(100), 
    allowNull: true 
  },
  vehicle_color: { 
    type: DataTypes.STRING(50), 
    allowNull: true 
  },
  nid_number: { 
    type: DataTypes.STRING(50), 
    allowNull: true 
  },
  nid_front: { 
    type: DataTypes.STRING(500), 
    allowNull: true,
    comment: 'NID front image file path'
  },
  nid_back: { 
    type: DataTypes.STRING(500), 
    allowNull: true,
    comment: 'NID back image file path'
  },
  driving_license: { 
    type: DataTypes.STRING(50), 
    allowNull: true 
  },
  license_expiry: { 
    type: DataTypes.DATEONLY, 
    allowNull: true 
  },
  license_image: { 
    type: DataTypes.STRING(500), 
    allowNull: true,
    comment: 'Driving license image file path'
  },
  status: { 
    type: DataTypes.INTEGER, 
    allowNull: true, 
    defaultValue: 1,
    comment: '1=Active, 0=Inactive'
  },
  created_at: { 
    type: DataTypes.DATE, 
    allowNull: false, 
    defaultValue: DataTypes.NOW 
  },
  updated_at: { 
    type: DataTypes.DATE, 
    allowNull: false, 
    defaultValue: DataTypes.NOW 
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'User who created this rider record'
  },

  rider_id: {
  type: DataTypes.STRING(8),
  allowNull: false,
  unique: true
},  

rider_user_id: {
  type: DataTypes.INTEGER,
  allowNull: false,
},
 
}, {
  tableName: "riders",
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  // Remove the indexes from here and handle them in migration
});

// Associations
Rider.associate = (models) => {
  Rider.belongsTo(models.User, { 
    foreignKey: 'user_id', 
    as: 'created_by' 
  });
  
  Rider.belongsTo(models.Warehouse, { 
    foreignKey: 'warehouse_id', 
    as: 'warehouse' 
  });
  
  Rider.belongsTo(models.Country, { 
    foreignKey: 'country_id', 
    as: 'country' 
  });
  
  Rider.belongsTo(models.State, { 
    foreignKey: 'state_id', 
    as: 'state' 
  });
  
  Rider.belongsTo(models.City, { 
    foreignKey: 'city_id', 
    as: 'city' 
  });

    Rider.belongsTo(models.User, { 
    foreignKey: 'rider_user_id', 
    as: 'user' 
  });
  
  
};

export default Rider;