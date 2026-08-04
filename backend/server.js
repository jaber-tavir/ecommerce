// import express from "express";
// import cors from "cors";
// import dotenv from "dotenv";

// import { connectDB, sequelize } from "./config/db.js";
// import userRoutes from "./routes/userRoutes.js";
// import authRoutes from "./routes/authRoutes.js";
// import categoryRoutes from "./routes/categoryRoutes.js";
// import brandRoutes from "./routes/brandRoutes.js";
// import colorRoutes from "./routes/colorRoutes.js";
// import sellerRoutes from "./routes/sellerRoutes.js";
// import attributeRoutes from "./routes/attributeRoutes.js";
// import flashDealRoutes from "./routes/flashDealRoutes.js";
// import orderRoutes from "./routes/orderRoutes.js";
// import productRoutes from "./routes/productRoutes.js";
// import reviewRoutes from "./routes/reviewRoutes.js";
// import shopRoutes from "./routes/shopRoutes.js";
// import commonRoutes from "./routes/commonRoutes.js";
// import packageRoutes from "./routes/packageRoutes.js";
// import areaRoutes from "./routes/areaRoutes.js";
// import pageRoutes from "./routes/pageRoutes.js";
// import blogRoutes from "./routes/blogRoutes.js";
// import wishlistRoutes from "./routes/wishlistRoutes.js";
// import ticketRoutes from "./routes/ticketRoutes.js";
// import authMiddleware from "./middleware/auth.js";

// // Load environment variables
// dotenv.config();

// const app = express();
// const PORT = process.env.PORT || 5000;

// // Enable CORS
// app.use(cors());

// // Parse JSON
// app.use(express.json());

// // Serve uploads folder
// app.use("/uploads", express.static("uploads"));

// // Connect to DB
// connectDB();
// sequelize.sync({ alter: false });

// // Routes
// app.use("/api/auth", authRoutes);
// app.use("/api/common", commonRoutes);
// app.use("/api/users", authMiddleware, userRoutes);
// app.use("/api/categories", authMiddleware, categoryRoutes);
// app.use("/api/brands", authMiddleware, brandRoutes);
// app.use("/api/colors", authMiddleware, colorRoutes);
// app.use("/api/seller", authMiddleware, sellerRoutes);
// app.use("/api/attribute-values", authMiddleware, attributeRoutes);
// app.use("/api/offers", authMiddleware, flashDealRoutes);
// app.use("/api/orders", authMiddleware, orderRoutes);
// app.use("/api/products", authMiddleware, productRoutes);
// app.use("/api/reviews", authMiddleware, reviewRoutes);
// app.use("/api/shops", authMiddleware, shopRoutes);
// app.use("/api/packages", authMiddleware, packageRoutes);
// app.use("/api/areas", authMiddleware, areaRoutes);
// app.use("/api/pages", authMiddleware, pageRoutes);
// app.use("/api/blogs", authMiddleware, blogRoutes);
// app.use("/api/wishlists", authMiddleware, wishlistRoutes);
// app.use("/api/tickets", authMiddleware, ticketRoutes);
// // Start server
// app.listen(PORT, "0.0.0.0", () => {
//   console.log(`🚀 Server running on http://127.0.0.1:${PORT}`);
// });



// NEW CONNECTION WITH SOCKET
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import http from "http"; // ✅ for server creation
import { Server } from "socket.io"; // ✅ Socket.IO import
import { connectDB, sequelize } from "./config/db.js";
import userRoutes from "./routes/userRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import brandRoutes from "./routes/brandRoutes.js";
import colorRoutes from "./routes/colorRoutes.js";
import sellerRoutes from "./routes/sellerRoutes.js";
import attributeRoutes from "./routes/attributeRoutes.js";
import flashDealRoutes from "./routes/flashDealRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import shopRoutes from "./routes/shopRoutes.js";
import commonRoutes from "./routes/commonRoutes.js";
import packageRoutes from "./routes/packageRoutes.js";
import areaRoutes from "./routes/areaRoutes.js";
import pageRoutes from "./routes/pageRoutes.js";
import blogRoutes from "./routes/blogRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import ticketRoutes from "./routes/ticketRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import unitRoutes from "./routes/unitRoutes.js";
import emailTemplateRoutes from "./routes/emailTemplateRoutes.js";
import paymentMethodRoutes from "./routes/paymentMethodRoutes.js";
import settingRoutes from "./routes/settingRoutes.js";
import warehouseRoutes from "./routes/warehouseRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import riderRoutes from "./routes/riderRoutes.js";
import riderAssignRoutes from "./routes/riderAssignRoutes.js";
import riderRatingRoutes from "./routes/riderRatingRoutes.js";
import assignDeliveryRiderRoutes from "./routes/assignDeliveryRiderRoutes.js";
import sellerWithdrawRequestRoutes from "./routes/sellerWithdrawRequestRoutes.js";
import roleRoutes from "./routes/roleRoutes.js";
import authMiddleware from "./middleware/auth.js";
import { connectRedis } from "./config/redis.js";


// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ✅ Create HTTP server and wrap Express
const server = http.createServer(app);

// ✅ Create Socket.IO server
const io = new Server(server, {
  cors: {
    origin: "*", // or your Next.js frontend URL
  },
});

// ✅ Make io accessible to routes
app.set("io", io);

// Enable CORS
// app.use(cors());
app.use(
  cors({
    // origin: [
    //   "https://production.metaxmart.com",
    //   "https://metaxmart.com",
    //   "http://localhost:3000",
    //   "http://localhost:8081",
    // ],
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization","X-User-Type"],
    credentials: false,
  })
);

// Must handle preflight
// app.options("*", cors());

// Parse JSON
app.use(express.json());

// app.use(multer().any());

// Serve uploads folder
app.use("/uploads", express.static("uploads"));
app.use(express.static("public"));
// Connect to DB
connectDB();
sequelize.sync({ alter: false });

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/common", commonRoutes);
app.use("/api/users", authMiddleware, userRoutes);
app.use("/api/categories", authMiddleware, categoryRoutes);
app.use("/api/brands", authMiddleware, brandRoutes);
app.use("/api/colors", authMiddleware, colorRoutes);
app.use("/api/seller", authMiddleware, sellerRoutes);
app.use("/api/attribute-values", authMiddleware, attributeRoutes);
app.use("/api/offers", authMiddleware, flashDealRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/products", authMiddleware, productRoutes);
app.use("/api/reviews", authMiddleware, reviewRoutes);
app.use("/api/shops", authMiddleware, shopRoutes);
app.use("/api/packages", authMiddleware, packageRoutes);
app.use("/api/areas", authMiddleware, areaRoutes);
app.use("/api/pages", authMiddleware, pageRoutes);
app.use("/api/blogs", authMiddleware, blogRoutes);
app.use("/api/wishlists", authMiddleware, wishlistRoutes);
app.use("/api/tickets", authMiddleware, ticketRoutes);
app.use("/api/reports", authMiddleware, reportRoutes);
app.use("/api/email/templates", authMiddleware, emailTemplateRoutes);
app.use("/api/payment-methods", paymentMethodRoutes);
app.use("/api/settings", authMiddleware, settingRoutes);
app.use("/api/units", authMiddleware, unitRoutes);
app.use("/api/warehouses", authMiddleware, warehouseRoutes);
app.use("/api/dashboard", authMiddleware, dashboardRoutes);
app.use("/api/riders",  riderRoutes);
app.use("/api/rider-assigns", authMiddleware, riderAssignRoutes);
app.use("/api/rider_ratings", authMiddleware, riderRatingRoutes);
app.use("/api/assign-delivery-riders", authMiddleware, assignDeliveryRiderRoutes);
app.use("/api/seller-withdraw", authMiddleware, sellerWithdrawRequestRoutes);
app.use("/api/role-permission", authMiddleware, roleRoutes);

// await connectRedis();
// // ✅ Handle Socket.IO events (optional logging)
// io.on("connection", (socket) => {
//   console.log("🟢 A user connected:", socket.id);
//   socket.on("disconnect", () => {
//     console.log("🔴 User disconnected:", socket.id);
//   });
// });

// // ✅ Start server
// server.listen(PORT, "0.0.0.0", () => {
//   console.log(`🚀 Server running with Socket.IO on http://127.0.0.1:${PORT}`);
// });
async function startServer() {
  try {
    // Connect DB (if async, you can await it too)
    // await connectRedis();
    console.log("✅ Redis Connected");

    // Socket events
    io.on("connection", (socket) => {
      console.log("🟢 A user connected:", socket.id);

      socket.on("disconnect", () => {
        console.log("🔴 User disconnected:", socket.id);
      });
    });

    // Start server
    server.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 Server running with Socket.IO on port ${PORT}`);
    });

  } catch (error) {
    console.error("❌ Failed to start server:", error);
  }
}

startServer();
