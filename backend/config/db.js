import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

export const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: "mysql",
    logging: false,
    pool: {
      max: 20,        // max concurrent DB connections
      min: 2,
      acquire: 60000, // wait 60s before throwing timeout
      idle: 10000
    },

    dialectOptions: {
      connectTimeout: 60000
    }
  }

);

export const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ MySQL connected");
  } catch (err) {
    console.error("❌ Unable to connect to MySQL:", err);
  }
};
