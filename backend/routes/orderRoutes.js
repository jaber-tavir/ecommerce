import express from "express";
import multer from "multer";
import bcrypt from "bcryptjs";
import { Op } from "sequelize";
import models from "../models/index.js";
import { v4 as uuidv4 } from "uuid";
import { sequelize } from "../config/db.js";
import puppeteer from "puppeteer";
const {
  AssignDeliveryRider,
  RiderAssign,
  Rider,
  Order,
  User,
  Shop,
  Country,
  State,
  City,
  EmailTemplate,
  SellerPackagePayment,
  Product,
  ProductStock,
  Address,
  OrderDetail,
  Item,
  FlashDealProduct,
  FlashDeal,
  Area,
  AreaValue,
  CouponUsage,
  Setting,
  Warehouse,
  Brand,
  RiderRating
} = models;
import {
  getDiscountedFlashDealProduct,
  getDiscountedPrice,
  calculateShipping,
  generateOrderCode,
  checkAuth,
} from "../utils/commonHelper.js";
import authMiddleware from "../middleware/auth.js";
const router = express.Router();
const upload = multer();
// import { fileURLToPath } from "url";
// import fs from "fs";
// import path from "path";
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

router.get("/", authMiddleware, async (req, res) => {
  try {
    const {
      search,
      page = "1",
      per_page = "10",
      delivery_status,
      payment_status,
      start_date,
      end_date,
    } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);
    let whereCondition = {};

    if (search && search.trim() !== "") {
      whereCondition.code = { [Op.like]: `%${search}%` };
    }

    if (delivery_status) {
      whereCondition.delivery_status = delivery_status;
    }

    if (payment_status) {
      whereCondition.payment_status = payment_status;
    }

    if (start_date && end_date) {
      whereCondition.created_at = {
        [Op.between]: [start_date, end_date],
      };
    }

    const values = await Order.findAll({
      where: whereCondition,
      include: [
        {
          model: OrderDetail,
          as: "order_details",
          include: {
            model: User,
            as: "seller",
            include: { model: Shop, as: "shop" },
          },
        },
        { model: User, as: "customer" },

        { model: User, as: "seller", include: [{ model: Shop, as: "shop" }] },

        // {
        //   model: RiderAssign,
        //   as: "rider",

        //   include: [{ model: Rider, as: "rider" }],
        // },
      ],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
    });

    const total = await Order.count({ where: whereCondition });
    res.json({
      data: values,
      total,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/all-pickup", authMiddleware, async (req, res) => {
  try {
    const {
      search,
      page = "1",
      per_page = "10",
      start_date,
      end_date,
    } = req.query;
    const { status } = req.params;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);
    let whereCondition = { delivery_type: "pickup" };

    // if (search && search.trim() !== "") {
    //   whereCondition.code = { [Op.like]: `%${search}%` };
    // }

    if (start_date && end_date) {
      whereCondition.created_at = {
        [Op.between]: [start_date, end_date],
      };
    }

    const values = await Order.findAll({
      where: whereCondition,
      include: [
        {
          model: OrderDetail,
          as: "order_details",
          include: {
            model: User,
            as: "seller",
            include: { model: Shop, as: "shop" },
          },
        },
        { model: User, as: "customer" },
        // {
        //   model: RiderAssign,
        //   as: "rider",

        //   include: [{ model: Rider, as: "rider" }],
        // },
        { model: User, as: "seller", include: [{ model: Shop, as: "shop" }] },
      ],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
    });

    const total = await Order.count({ where: whereCondition });
    res.json({
      data: values,
      total,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/delivery-status/:status", authMiddleware, async (req, res) => {
  try {
    const {
      search,
      page = "1",
      per_page = "10",
      start_date,
      end_date,
    } = req.query;
    const { status } = req.params;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);
    let whereCondition;

    if (status === "pickup") {
      whereCondition = { delivery_type: status };
    } else {
      whereCondition = { delivery_status: status };
    }

    if (search && search.trim() !== "") {
      whereCondition.code = { [Op.like]: `%${search}%` };
    }

    if (start_date && end_date) {
      whereCondition.created_at = {
        [Op.between]: [start_date, end_date],
      };
    }

    const values = await Order.findAll({
      where: whereCondition,
      include: [
        {
          model: OrderDetail,
          as: "order_details",
          include: {
            model: User,
            as: "seller",
            include: { model: Shop, as: "shop" },
          },
        },
        { model: User, as: "customer" },
        // {
        //   model: RiderAssign,
        //   as: "rider",

        //   include: [{ model: Rider, as: "rider" }],
        // },
        { model: User, as: "seller", include: [{ model: Shop, as: "shop" }] },
      ],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
    });
    const total = await Order.count({ where: whereCondition });
    res.json({
      data: values,
      total,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/delivery-type/:status", authMiddleware, async (req, res) => {
  try {
    const {
      search,
      page = "1",
      per_page = "10",
      start_date,
      end_date,
      assign_status,
      rececive_status,
      rider_id,
    } = req.query;

    const { status } = req.params;

    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    // ✅ IMPORTANT: table-qualified where condition
    let whereCondition = {
      "$OrderDetail.delivery_type$": status,
      "$OrderDetail.rider_assign_status$": assign_status === "not_assigned" ? 0 : 1,
      // "$OrderDetail.rider_id$": ,
    };


    // 📅 date filter
    if (start_date && end_date) {
      whereCondition["$OrderDetail.created_at$"] = {
        [Op.between]: [start_date, end_date],
      };
    }

    if (rececive_status === 'rider_rececived') {
      whereCondition["$OrderDetail.pickup_status$"] = "received",
        whereCondition["$OrderDetail.rider_assign_status$"] = 1

    }

    if (rececive_status === 'hub_rececived') {
      whereCondition["$OrderDetail.admin_pickup_status$"] = "completed",
        whereCondition["$OrderDetail.rider_assign_status$"] = 1
    }
    if (rider_id) {
      whereCondition["$OrderDetail.rider_id$"] = rider_id
    }


    const riders = await Rider.findAll({
      subQuery: false,
      where: { status: 1 },
      attributes: ['id', 'full_name'],
      required: true,

    });

    // const aggregatedIds = await OrderDetail.findAll({
    //   attributes: [
    //     "order_id",
    //     "seller_id",
    //     "rider_id",
    //     [sequelize.fn("MAX", sequelize.col("OrderDetail.id")), "id"],
    //     [sequelize.fn("MAX", sequelize.col("OrderDetail.user_warehouse_id")), "user_warehouse_id",],
    //     [sequelize.fn("MAX", sequelize.col("OrderDetail.admin_warehouse_id")), "admin_warehouse_id",],
    //   ],
    //   where: whereCondition,
    //   include: [
    //     {
    //       model: Warehouse,
    //       as: "user_warehouse",
    //       attributes: ["id", "title"],
    //     },
    //     {
    //       model: Warehouse,
    //       as: "admin_warehouse",
    //       attributes: ["id", "title"],
    //     },
    //   ],
    //   group: ["order_id", "seller_id", "user_warehouse.id", "admin_warehouse.id","rider_id"],
    //   raw: true,
    // });



    // const orderDetailIds = aggregatedIds.map(i => i.id);
    // console.log(orderDetailIds)

    // whereCondition['$OrderDetail.id$'] = orderDetailIds;
    // return res.json("asfd");

    const values = await OrderDetail.findAll({
      where: whereCondition,
      attributes: [
        "order_id",
        "seller_id",
        "rider_id",
        [sequelize.fn("MAX", sequelize.col("OrderDetail.id")), "id"],
        [sequelize.fn("MAX", sequelize.col("OrderDetail.delivery_type")), "delivery_type",],
        [sequelize.fn("MAX", sequelize.col("OrderDetail.delivery_status")), "delivery_status",],
        [sequelize.fn("MAX", sequelize.col("OrderDetail.user_warehouse_id")), "user_warehouse_id",],
        [sequelize.fn("MAX", sequelize.col("OrderDetail.admin_warehouse_id")), "admin_warehouse_id",],
      ],

      include: [
        {
          model: User,
          as: "seller",
          attributes: ["id", "name"],
          include: {
            model: Shop,
            as: "shop",
            attributes: ["id", "name"],
          },
        },

        {
          model: Warehouse,
          as: "user_warehouse",
          attributes: ["id", "title"],
        },
        {
          model: Rider,
          as: "rider"
        },

        {
          model: Warehouse,
          as: "admin_warehouse",
          attributes: ["id", "title"],
        },

        {
          model: Order,
          as: "order",
          include: [
            {
              model: User,
              as: "customer",
              attributes: ["id", "name"],
            },
          ],
        },
      ],

      group: [
        "order_id",
        "seller_id",

        "seller.id",
        "seller->shop.id",

        "user_warehouse.id",
        "admin_warehouse.id",

        "order.id",
        "order->customer.id",
        "rider_id"
      ],

      subQuery: false,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [[sequelize.literal("id"), "DESC"]],
    });

    // ✅ total count (unique order_id + seller_id)
    const totalRows = await OrderDetail.findAll({
      where: whereCondition,
      attributes: ["order_id", "seller_id"],
      group: ["order_id", "seller_id"],
      raw: true,
    });

    const total = totalRows.length;

    res.json({
      data: values,
      riders: riders,
      total,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/delivery', authMiddleware, async (req, res) => {
  try {
    const {
      search,
      page = "1",
      per_page = "10",
      delivery_status = "pending",
      rider_id, start_date, end_date
    } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    if (pageNumber < 1 || pageSize < 1) {
      return res.status(400).json({ error: "Page and per_page must be positive integers" });
    }

    let whereCondition = {};

    if (search && search.trim() !== "") {
      whereCondition.code = { [Op.like]: `%${search}%` };
    }

    if (delivery_status) {
      whereCondition.delivery_status = delivery_status;
    }

    if (start_date && end_date) {
      whereCondition.created_at = {
        [Op.between]: [new Date(start_date), new Date(end_date)],
      };
    }


    // if (rider_id) {
    //   whereCondition['$assign_delivery_rider.rider_id$'] = rider_id;
    // }


    const values = await Order.findAll({
      where: whereCondition,
      include: [
        {
          model: OrderDetail,
          as: "order_details",
          include: {
            model: User,
            as: "seller",
            include: { model: Shop, as: "shop" },
          },
        },
        {
          model: User,
          as: "customer"
        },
        {
          model: AssignDeliveryRider,
          as: "assign_delivery_rider",
          required: !!rider_id,
          where: rider_id ? { rider_id } : undefined,
          include: [{ model: Rider, as: "rider" }],
        },
        {
          model: User,
          as: "seller",
          include: [{ model: Shop, as: "shop" }]
        },
      ],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
      subQuery: false,
    });
    const total = await Order.count({
      where: whereCondition, include: [{
        model: AssignDeliveryRider,
        as: "assign_delivery_rider",
        required: !!rider_id,
        where: rider_id ? { rider_id } : undefined,
        include: [{ model: Rider, as: "rider" }],
      },]
    });
    res.json({
      data: values,
      total,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/riders', authMiddleware, async (req, res) => {
  try {
    const riders = await Rider.findAll({
      order: [["full_name", "ASC"]],
    });
    return res.json(riders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }

})

router.get("/delivery-x", authMiddleware, async (req, res) => {
  try {
    const {
      search,
      page = "1",
      per_page = "10",
      delivery_status,
      payment_status,
      start_date,
      end_date,
      rider_id,
    } = req.query;


    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    if (pageNumber < 1 || pageSize < 1) {
      return res.status(400).json({ error: "Page and per_page must be positive integers" });
    }

    let whereCondition = {};

    if (search && search.trim() !== "") {
      whereCondition.code = { [Op.like]: `%${search}%` };
    }

    if (delivery_status) {
      whereCondition.delivery_status = delivery_status;
    }

    // if (payment_status) {
    //   whereCondition.payment_status = payment_status;
    // }

    // if (start_date && end_date) {
    //   whereCondition.created_at = {
    //     [Op.between]: [new Date(start_date), new Date(end_date)],
    //   };
    // }

    // Rider ID দিয়ে filter - Option 1: Sequelize literal
    // if (rider_id) {
    //   whereCondition['$assign_delivery_rider.rider_id$'] = rider_id;
    // }

    // Include query
    const include = [
      {
        model: OrderDetail,
        as: "order_details",
        include: {
          model: User,
          as: "seller",
          include: { model: Shop, as: "shop" },
        },
      },
      {
        model: User,
        as: "customer"
      },
      {
        model: AssignDeliveryRider,
        as: "assign_delivery_rider",
        include: [{ model: Rider, as: "rider" }],
        required: rider_id ? true : false, // rider_id থাকলে required true
      },
      {
        model: User,
        as: "seller",
        include: [{ model: Shop, as: "shop" }]
      },
    ];

    // console.log("Where condition:", JSON.stringify(whereCondition, null, 2)); // Debug

    const values = await Order.findAll({
      where: whereCondition,
      include: include,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
      subQuery: false,
    });

    const riders = await Rider.findAll({
      order: [["full_name", "ASC"]],
    });

    // Filter completed orders
    const completedOrders = values.filter(order => {
      const orderDetails = order.order_details || [];

      // Check if all order_details have admin_pickup_status === "completed"
      const allCompleted = orderDetails.length > 0 &&
        orderDetails.every(detail =>
          detail.admin_pickup_status === "completed"
        );

      return allCompleted;
    });

    // Process only completed orders
    const processedValues = completedOrders.map(order => {
      const orderData = order.toJSON();
      orderData.complete_status = true;
      return orderData;
    });

    // Total count এর জন্য আলাদা query
    const allOrders = await Order.findAll({
      where: whereCondition,
      include: [
        {
          model: OrderDetail,
          as: "order_details",
          attributes: ['admin_pickup_status']
        },
        {
          model: AssignDeliveryRider,
          as: "assign_delivery_rider",
          required: rider_id ? true : false,
          ...(rider_id && { where: { rider_id: rider_id } })
        }
      ]
    });

    const totalCompletedOrders = allOrders.filter(order => {
      const orderDetails = order.order_details || [];
      return orderDetails.length > 0 &&
        orderDetails.every(detail => detail.admin_pickup_status === "completed");
    }).length;

    const totalPages = Math.ceil(totalCompletedOrders / pageSize);

    res.json({
      data: processedValues,
      total: totalCompletedOrders,
      riders: riders,
      currentPage: pageNumber,
      totalPages,
      hasNextPage: pageNumber < totalPages,
      hasPrevPage: pageNumber > 1,
    });

  } catch (err) {
    console.error("Delivery fetch error:", err);
    res.status(500).json({
      error: "Failed to fetch delivery data",
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});

router.get("/pickup-received", authMiddleware, async (req, res) => {
  try {
    const {
      search,
      page = "1",
      per_page = "10",
      start_date,
      end_date,
      assign_status,
      rececive_status,
      rider_id,
    } = req.query;


    const { status } = req.params;

    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    // ✅ IMPORTANT: table-qualified where condition
    let whereCondition = {
      "$OrderDetail.delivery_type$": "pickup",
      "$OrderDetail.rider_assign_status$": 1,
      // "$OrderDetail.rider_id$": ,
    };


    // 📅 date filter
    if (start_date && end_date) {
      whereCondition["$OrderDetail.received_date$"] = {
        [Op.between]: [start_date, end_date],
      };
    }



    whereCondition["$OrderDetail.pickup_status$"] = "received",
      whereCondition["$OrderDetail.rider_assign_status$"] = 1,
      whereCondition["$OrderDetail.admin_pickup_status$"] = null


    if (rececive_status) {
      whereCondition["$OrderDetail.admin_pickup_status$"] = rececive_status
    }

    if (rider_id) {

      whereCondition["$OrderDetail.rider_id$"] = rider_id

    }

    //  return res.status(404).json({ 
    //   success: false,
    //   whereCondition: whereCondition
    // });


    const riders = await Rider.findAll({
      subQuery: false,
      where: { status: 1 },
      attributes: ['id', 'full_name'],
      required: true,

    });


    const values = await OrderDetail.findAll({
      where: whereCondition,

      include: [
        {
          model: User,
          as: "seller",
          attributes: ["id", "name"],
          include: {
            model: Shop,
            as: "shop",
            attributes: ["id", "name"],
          },
        },

        {
          model: Warehouse,
          as: "user_warehouse",
          attributes: ["id", "title"],
        },
        {
          model: Rider,
          as: "rider"
        },

        {
          model: Warehouse,
          as: "admin_warehouse",
          attributes: ["id", "title"],
        },

        {
          model: Order,
          as: "order",
          // attributes: ["id", "code", "created_at"],
          include: [
            {
              model: User,
              as: "customer",
              attributes: ["id", "name"],
            },
          ],
        },
      ],

      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [[sequelize.literal("id"), "DESC"]],
    });

    // ✅ total count (unique order_id + seller_id)
    const totalRows = await OrderDetail.findAll({
      where: whereCondition,
      attributes: ["order_id", "seller_id"],
      raw: true,
    });

    const total = totalRows.length;

    res.json({
      data: values,
      riders: riders,
      total,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});


router.get("/self-delivery-received", authMiddleware, async (req, res) => {
  try {
    const {
      search,
      page = "1",
      per_page = "10",
      start_date,
      end_date,
      assign_status,
      rececive_status,
      seller_id,
    } = req.query;


    const { status } = req.params;

    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    // ✅ IMPORTANT: table-qualified where condition
    let whereCondition = {
      "$OrderDetail.delivery_type$": "self_delivery",

    };


    // 📅 date filter
    if (start_date && end_date) {
      whereCondition["$OrderDetail.received_date$"] = {
        [Op.between]: [start_date, end_date],
      };
    }

    whereCondition["$OrderDetail.rider_assign_status$"] = 0,
      whereCondition["$OrderDetail.admin_pickup_status$"] = null


    if (rececive_status) {
      whereCondition["$OrderDetail.admin_pickup_status$"] = rececive_status
    }

    if (seller_id) {

      whereCondition["$OrderDetail.seller_id$"] = seller_id

    }

    //  return res.status(404).json({ 
    //   success: false,
    //   whereCondition: whereCondition
    // });


    const riders = await Rider.findAll({
      subQuery: false,
      where: { status: 1 },
      attributes: ['id', 'full_name'],
      required: true,

    });


    const values = await OrderDetail.findAll({
      where: whereCondition,

      include: [
        {
          model: User,
          as: "seller",
          attributes: ["id", "name"],
          include: {
            model: Shop,
            as: "shop",
            attributes: ["id", "name"],
          },
        },

        {
          model: Warehouse,
          as: "user_warehouse",
          attributes: ["id", "title"],
        },
        {
          model: Rider,
          as: "rider"
        },

        {
          model: Warehouse,
          as: "admin_warehouse",
          attributes: ["id", "title"],
        },

        {
          model: Order,
          as: "order",
          // attributes: ["id", "code", "created_at"],
          include: [
            {
              model: User,
              as: "customer",
              attributes: ["id", "name"],
            },
          ],
        },
      ],

      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [[sequelize.literal("id"), "DESC"]],
    });

    // ✅ total count (unique order_id + seller_id)
    const totalRows = await OrderDetail.findAll({
      where: whereCondition,
      attributes: ["order_id", "seller_id"],
      raw: true,
    });

    const sellers = await User.findAll({

      where: { user_type: "seller" },
      attributes: ['id', 'name'],
      required: true,
      include: [
        { model: Shop, as: "shop" },
      ],
    });

    const total = totalRows.length;

    res.json({
      data: values,
      sellers: sellers,
      total,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get("/seller", authMiddleware, handler);
router.get("/seller/:status", authMiddleware, handler);

router.get("/all-seller/data", authMiddleware, async (req, res) => {
  try {
    const { search, page = "1", per_page = "10", start_date, end_date } = req.query;
    const { status } = req.params;

    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    let orderWhere = {};


    // ✅ Filter order status
    if (status) {
      const allowed = [
        "return",
        "pending",
        "cancelled",
        "delivered",
        "picked_up",
        "in_courier",
        "processing",
      ];

      if (!allowed.includes(status)) {
        return res.status(400).json({ error: "Not Found." });
      }

      orderWhere.delivery_status = status;
    }

    // ✅ Search by order name
    if (search?.trim()) {
      orderWhere.code = { [Op.like]: `%${search}%` };
    }
    if (start_date && end_date) {
      orderWhere.created_at = {
        [Op.between]: [start_date, end_date],
      };
    }

    const sellers = await User.findAll({
      where: { user_type: "seller" },
      attributes: ["id", "name", "email"]
    });
    const sellerIds = sellers.map(seller => seller.id);


    const { count, rows } = await Order.findAndCountAll({
      where: orderWhere,
      distinct: true, // important for correct count
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
      include: [
        {
          model: OrderDetail,
          as: "order_details",
          where: {
            seller_id: sellerIds
          },
          include: {
            model: User,
            as: "seller",
            include: { model: Shop, as: "shop" },
          },
        },
        {
          model: User,
          as: "customer",
        },
      ],
    });

    res.json({
      data: rows,
      total: count,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

async function handler(req, res) {
  try {
    const { id } = req.user;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: "User not found" });

    const { search, page = "1", per_page = "10", pickup } = req.query;
    const { status } = req.params;

    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    let whereCondition = {};
    if (status) {
      const allowed = [
        "return",
        "pending",
        "cancelled",
        "delivered",
        "picked_up",
        "in_courier",
        "processing",
      ];

      if (!allowed.includes(status)) {
        return res.status(400).json({ error: "Not Found." });
      }

      if (status === "active") {
        whereCondition.delivery_status = "delivered";
      } else {
        whereCondition.delivery_status = status;
      }
    }

    if (search && search.trim() !== "") {
      whereCondition.name = { [Op.like]: `%${search}%` };
    }

    let whereConditionDetails = {};

    whereConditionDetails.seller_id = id;



    const orders = await Order.findAll({
      where: whereCondition,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
      include: [
        {
          model: OrderDetail,
          as: "order_details",
          where: { seller_id: id },
          include: {
            model: User,
            as: "seller",
            include: { model: Shop, as: "shop" },
          },
        },
        { model: User, as: "customer" },
        { model: User, as: "seller", include: [{ model: Shop, as: "shop" }] },
      ],
    });

    const total = await Order.count({
      where: whereCondition,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
      include: [
        {
          model: OrderDetail,
          as: "order_details",
          where: whereConditionDetails,
          include: {
            model: User,
            as: "seller",
            include: { model: Shop, as: "shop" },
          },
        },
        { model: User, as: "customer" },
        { model: User, as: "seller", include: [{ model: Shop, as: "shop" }] },
      ],
    });

    res.json({ data: orders, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}


router.get("/customer", authMiddleware, async (req, res) => {
  try {
    const { id: userId } = req.user;
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ error: "User not found" });
    const {
      search,
      page = "1",
      per_page = "10",
      delivery_status,
      payment_status,
      start_date,
      end_date,
    } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);
    let whereCondition = { user_id: userId };

    if (search && search.trim() !== "") {
      whereCondition.code = { [Op.like]: `%${search}%` };
    }

    if (delivery_status) {
      whereCondition.delivery_status = delivery_status;
    }

    if (payment_status) {
      whereCondition.payment_status = payment_status;
    }

    if (start_date && end_date) {
      whereCondition.created_at = {
        [Op.between]: [start_date, end_date],
      };
    }

    const values = await Order.findAll({
      where: whereCondition,
      include: [
        {
          model: OrderDetail,
          as: "order_details",
          include: [
            {
              model: User,
              as: "seller",
              include: { model: Shop, as: "shop" },
            },
            {
              model: Product,
              as: "product",
              include: { model: Brand, as: "brand" },
            },
          ],
        },
        { model: User, as: "customer" },
      ],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
    });
    const total = await Order.count({ where: whereCondition });
    res.json({
      data: values,
      total,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/fetch/seo-setting", async (req, res) => {
  try {
    const settings = await Setting.findAll({
      where: {
        type: {
          [Op.in]: [
            "meta_title",
            "meta_description",
            "meta_keywords",
            "meta_image",
          ],
        },
      },
    });

    // Convert array to object
    const settingsObject = {};
    settings.forEach((setting) => {
      settingsObject[setting.type] = setting.value;
    });

    res.status(200).json({
      success: true,
      data: settingsObject,
    });
  } catch (error) {
    console.error("SEO settings fetch error:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: error.message,
    });
  }
});

router.get("/check-warehouses-active", authMiddleware, async (req, res) => {
  try {
    const { id: userId } = req.user;

    const settings = await Setting.findAll({
      where: {
        type: {
          [Op.in]: ["warehouse_status"],
        },
      },
    });

    // Convert array to object
    const settingsObject = {};
    settings.forEach((setting) => {
      settingsObject[setting.type] = setting.value;
    });

    let whereCondition = {
      user_id: userId,
      status: 1,
    };

    const warehouses = await Warehouse.findAll({
      where: whereCondition,
      include: [
        {
          model: Country,
          as: "country",
        },
        { model: State, as: "state" },
        { model: City, as: "city" },
        { model: User, as: "user" },
      ],

      order: [["id", "DESC"]],
    });

    let whereConditionAdmin = {
      status: 1,
    };

    const admin_warehouses = await Warehouse.findAll({
      where: whereConditionAdmin,
      include: [
        {
          model: Country,
          as: "country",
        },
        {
          model: State,
          as: "state",
        },
        {
          model: City,
          as: "city",
        },
        {
          model: User,
          as: "user",
          where: {
            user_type: "admin",
          },
          required: true,
        },
      ],
      order: [["id", "DESC"]],
    });

    return res.json({
      warehouse_status: settings[0]?.value ?? null,
      user_warehouses: warehouses,
      admin_warehouses: admin_warehouses,
    });

    //    res.status(200).json({
    //   warehouse_status: settings[0]?.value ?? null,
    //   user_warehouses: warehouses

    // });
  } catch (error) {
    console.error("SEO settings fetch error:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: error.message,
    });
  }
});

router.get("/:id", authMiddleware, async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id: userId } = req.user;

    // find the user
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    // Base order query
    const orderQuery = {
      where: { id: req.params.id },
      include: [
        {
          model: OrderDetail,
          as: "order_details",
          include: [
            {
              model: User,
              as: "seller",
              include: { model: Shop, as: "shop" },
            },
            { model: Product, as: "product" },

            {
              model: Warehouse,
              as: "user_warehouse",
              include: [
                {
                  model: Country,
                  as: "country",
                },
                { model: State, as: "state" },
                { model: City, as: "city" },
              ],
            },

            {
              model: Warehouse,
              as: "admin_warehouse",
              include: [
                {
                  model: Country,
                  as: "country",
                },
                { model: State, as: "state" },
                { model: City, as: "city" },
              ],
            },
          ],
        },
        { model: User, as: "customer" },
        // {
        //   model: RiderAssign,
        //   as: "rider",

        //   include: [{ model: Rider, as: "rider" }],
        // },
      ],
    };

    // Fetch the order
    const order = await Order.findOne(orderQuery);

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Authorization logic
    if (user.user_type === "customer" && order.user_id !== user.id) {
      return res
        .status(403)
        .json({ error: "You are not authorized to view this order" });
    }

    if (user.user_type === "seller") {
      // Check if this seller is part of the order details
      const sellerOrder = await Order.findOne({
        where: { id: req.params.id },
        include: [
          {
            model: OrderDetail,
            as: "order_details",
            where: { seller_id: user.id },
            include: [
              {
                model: User,
                as: "seller",
                include: { model: Shop, as: "shop" },
              },
              {
                model: Rider,
                as: "rider",
                required: false,
              },
              { model: Product, as: "product" },
              {
                model: Warehouse,
                as: "user_warehouse",
                include: [
                  {
                    model: Country,
                    as: "country",
                  },
                  { model: State, as: "state" },
                  { model: City, as: "city" },
                ],
              },

              {
                model: Warehouse,
                as: "admin_warehouse",
                include: [
                  {
                    model: Country,
                    as: "country",
                  },
                  { model: State, as: "state" },
                  { model: City, as: "city" },
                ],
              },
            ],
          },
        ],
      });

      if (!sellerOrder) {
        return res
          .status(403)
          .json({ error: "You are not authorized to view this order" });
      }
      return res.json(sellerOrder);
    }

    let whereCondition = {
      "$OrderDetail.order_id$": req.params.id,
    };

    const values = await OrderDetail.findAll({
      where: {
        order_id: req.params.id,
      },

      attributes: [
        "order_id",
        "seller_id",
        "rider_id",

        [sequelize.fn("MAX", sequelize.col("OrderDetail.id")), "id"],
        // [sequelize.fn("MAX", sequelize.col("OrderDetail.rider_id")), "rider_id"],
        [
          sequelize.fn("MAX", sequelize.col("OrderDetail.delivery_type")),
          "delivery_type",
        ],
        [
          sequelize.fn("MAX", sequelize.col("OrderDetail.pickup_status")),
          "pickup_status",
        ],
        [
          sequelize.fn("MAX", sequelize.col("OrderDetail.rider_assign_status")),
          "rider_assign_status",
        ],
        [
          sequelize.fn("MAX", sequelize.col("OrderDetail.delivery_status")),
          "delivery_status",
        ],
        [
          sequelize.fn("MAX", sequelize.col("OrderDetail.user_warehouse_id")),
          "user_warehouse_id",
        ],
        [
          sequelize.fn("MAX", sequelize.col("OrderDetail.admin_warehouse_id")),
          "admin_warehouse_id",
        ],
      ],

      include: [
        {
          model: Rider,
          as: "rider",
          required: false,
        },
        {
          model: User,
          as: "seller",
          attributes: ["id", "name"],
          include: {
            model: Shop,
            as: "shop",
            attributes: ["id", "name"],
          },
        },

        {
          model: Warehouse,
          as: "user_warehouse",
          attributes: ["id", "title"],
          include: [
            { model: Country, as: "country" },
            { model: State, as: "state" },
            { model: City, as: "city" },
          ],
        },

        {
          model: Warehouse,
          as: "admin_warehouse",
          attributes: ["id", "title"],
          include: [
            { model: Country, as: "country" },
            { model: State, as: "state" },
            { model: City, as: "city" },
          ],
        },

        {
          model: Order,
          as: "order",
          include: [
            {
              model: User,
              as: "customer",
              attributes: ["id", "name"],
            },
          ],
        },
      ],

      group: [
        "order_id",
        "seller_id",
        "rider_id",
        "seller.id",
        "seller->shop.id",
        "user_warehouse.id",
        "admin_warehouse.id",
        "order.id",
        "order->customer.id",
      ],

      order: [[sequelize.fn("MAX", sequelize.col("OrderDetail.id")), "DESC"]],
    });

    res.json({
      order: order,
      values: values,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  } finally {
    await t.commit(); // only commit if you started a transaction
  }
});

router.get("/code/:code", authMiddleware, async (req, res) => {
  const t = await sequelize.transaction(); // only if you really need a transaction
  try {
    const { id: userId } = req.user;

    // find the user
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    // Base order query
    const orderQuery = {
      where: { code: req.params.code },
      include: [
        {
          model: OrderDetail,
          as: "order_details",
          include: [
            {
              model: User,
              as: "seller",
              include: { model: Shop, as: "shop" },
            },
            { model: Product, as: "product" },
          ],
        },
        { model: User, as: "customer" },
      ],
    };

    // Fetch the order
    const order = await Order.findOne(orderQuery);

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Authorization logic
    if (user.user_type === "customer" && order.user_id !== user.id) {
      return res
        .status(403)
        .json({ error: "You are not authorized to view this order" });
    }

    if (user.user_type === "seller") {
      // Check if this seller is part of the order details
      const sellerOrder = await Order.findOne({
        where: { code: req.params.code },
        include: [
          {
            model: OrderDetail,
            as: "order_details",
            where: { seller_id: user.id },
            include: [
              {
                model: User,
                as: "seller",
                include: { model: Shop, as: "shop" },
              },
              { model: Product, as: "product" },
            ],
          },
        ],
      });

      if (!sellerOrder) {
        return res
          .status(403)
          .json({ error: "You are not authorized to view this order" });
      }
    }

    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  } finally {
    await t.commit(); // only commit if you started a transaction
  }
});

router.post("/invoice/pdf/:code", authMiddleware, async (req, res) => {
  try {
    // 1️⃣ Fetch order from DB
    const { id } = req.user;
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    let whereCondition = { id: req.params.code };
    if (user.user_type === "customer") {
      whereCondition = { code: req.params.code };
    }
    let order = await Order.findOne({
      where: whereCondition,
      include: [
        {
          model: OrderDetail,
          as: "order_details",
          include: { model: Product, as: "product" },
        },
        { model: User, as: "customer" },
      ],
    });

    if (user.user_type === "seller") {
      order = await Order.findOne({
        where: whereCondition,
        include: [
          {
            model: OrderDetail,
            as: "order_details",
            where: { seller_id: user.id },
            include: { model: Product, as: "product" },
          },
          { model: User, as: "customer" },
        ],
      });
    }

    if (!order) return res.status(404).json({ error: "Order not found" });

    const shippingAddress = order.shipping_address
      ? JSON.parse(order.shipping_address)
      : {};
    const orderDate = new Date(order.date * 1000).toLocaleString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true, // this gives AM/PM
    });
    let subTotal = order.sub_total.toFixed(2);
    let shippingCost = order.shipping_amount.toFixed(2);
    let taxTotal = order.tax_total?.toFixed(2) || "0.00";
    let couponDiscount = order.coupon_discount.toFixed(2);
    let grandTotal = order.grand_total.toFixed(2);

    if (user.user_type === "seller") {
      subTotal = order?.order_details.reduce(
        (sum, item) => sum + Number(item.price) * Number(item.quantity),
        0
      );
      taxTotal = order?.order_details.reduce(
        (sum, item) => sum + Number(item.tax),
        0
      );
      shippingCost = order?.order_details.reduce(
        (sum, item) => sum + Number(item.shipping_cost),
        0
      );
      grandTotal = subTotal + taxTotal + shippingCost;
    }

    const owner = await User.findOne({
      where: { user_type: "admin" },
      include: { model: Shop, as: "shop" },
    });
    const settings = await Setting.findAll({
      where: {
        type: {
          [Op.in]: [
            'system_logo_black',
            'system_logo_white',
            'site_name'
          ]
        }
      }
    });
    const settingsObject = {};
    settings.forEach(setting => {
      settingsObject[setting.type] = setting.value;
    });

    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <title>Invoice #${order.code}</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      font-size: 12px;
      color: #333;
      margin: 0;
      padding: 0;
    }

    .invoice-container {
      max-width: 800px;
      margin: 20px auto;
      border: 1px solid #ddd;
      padding: 20px;
      background-color: #fff;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      background-color: #f5f5f5;
      padding: 10px;
    }

    .header img {
      height: 50px;
    }

    .header .invoice-title {
      font-weight: bold;
      font-size: 13px;
    }

    .section {
      margin-bottom: 20px;
    }

    .section h5 {
      margin-bottom: 10px;
      font-weight: bold;
    }

    .table th,
    .table td {
      padding: 8px;
      font-size: 12px;
    }

    .text-end {
      text-align: right;
    }

    .total-row {
      font-weight: bold;
    }

    .line-item {
      display: flex;
      justify-content: space-between;
      margin: 4px 0;
    }

    .section-2 {
      max-width: 180px;
      margin-left: auto;
      /* aligns section to the right */
      font-family: Arial, sans-serif;
      font-size: 12px;
    }

    .total-rows {
      font-weight: bold;
      border-top: 1px solid #ccc;
      margin-top: 6px;
      padding-top: 6px;
    }
  </style>
</head>

<body>
  <div class="invoice-container">
    <div class="header">
      <div>
        <img height="10" src="${process.env.DOMAIN}/uploads/${settingsObject?.system_logo_white}" alt="Logo" />
        <p>${settingsObject?.site_name}<br />
          Email: ${owner.email}<br />
          Phone: ${owner.phone}</p>
      </div>
      <div class="">
        <b>INVOICE</b> <br />
        Order Code: ${order.code}<br />
        Order date: ${orderDate}<br />
        Payment method: <span class="text-capitalize">${order.payment_type.replace(
      /_/g,
      " "
    )}</span>
      </div>
    </div>
    <div class="section">
      <h5>Bill To:</h5>
      <p>
       <address>
        <strong class="text-main">${shippingAddress?.name ?? ""}</strong><br />
          ${[
        shippingAddress?.phone,
        shippingAddress?.address,
        [shippingAddress?.country, shippingAddress?.state].filter(Boolean).join(", "),
        [shippingAddress?.city, shippingAddress?.postal_code].filter(Boolean).join(", ")
      ]
        .filter(Boolean)
        .join("<br />")}
       </address>
      </p>
    </div>

    <div class="section">
      <table class="table table-bordered">
        <thead class="table-light">
          <tr>
            <th>Product Name</th>
            <th>Delivery Type</th>
            <th class="text-center">Qty</th>
            <th class="text-center">Unit price</th>
            <th class="text-center">Tax</th>
            <th class="text-center">Total</th>
          </tr>
        </thead>
        <tbody>
          ${order.order_details
        .map(
          (item) => `
          <tr>
            <td>${item.product?.name} <br /> ${item.variation ? item.variation : ""
            }</td>
            <td class="text-capitalize">${item.shipping_type.replace(/_/g, " ") || "Home Delivery"
            }</td>
            <td class="text-center">${item.quantity}</td>
            <td class="text-end">$${item.price.toFixed(2)}</td>
            <td class="text-end">$${item.tax?.toFixed(2) || "0.00"}</td>
            <td class="text-end">$${(item.price * item.quantity).toFixed(
              2
            )}</td>
          </tr>
          `
        )
        .join("")}
        </tbody>
      </table>
    </div>

    <div class="section-2 text-end">

      <div class="line-item"><span>Sub Total</span><span>$${subTotal}</span></div>
      <div class="line-item"><span>Shipping cost</span><span>$${shippingCost}</span></div>
      <div class="line-item"><span>Total Tax</span><span>$${taxTotal}</span></div>
      ${user.user_type !== "seller"
        ? `<div class="line-item"><span>Coupon
          Discount</span><span>$${couponDiscount}</span></div>`
        : ""
      }
      <div class="line-item total-rows"><span>Grand Total</span><span>$${grandTotal}</span></div>
    </div>
  </div>
</body>
</html>
    `;

    res.setHeader("Content-Type", "text/html");
    return res.send(htmlContent);

    // 3️⃣ Launch Puppeteer and generate PDF
    const browser = await puppeteer.launch({
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
    const page = await browser.newPage();

    await page.setContent(htmlContent, { waitUntil: "networkidle0" });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "20px", bottom: "20px", left: "20px", right: "20px" },
    });

    await browser.close();
    const now = new Date();

    // Format date and time safely for filenames
    const formattedDate = now
      .toISOString()
      .replace(/T/, "_") // replace "T" with "_"
      .replace(/:/g, "-") // replace ":" with "-"
      .replace(/\..+/, ""); // remove milliseconds

    // 4️⃣ Send PDF to client
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=invoice-${order.code}-${formattedDate}.pdf`
    );
    res.send(pdfBuffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Internal server error" });
  }
});

router.put("/:id/update", upload.none(), authMiddleware, async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id: userId } = req.user;

    const user = await User.findByPk(userId);
    if (!user) {
      await t.rollback();
      return res.status(404).json({ error: "User not found" });
    }

    const order = await Order.findOne({
      where: { id: req.params.id },
      include: [
        {
          model: OrderDetail,
          as: "order_details",
          where: { seller_id: user.id },
          required: false,
        },
      ],
      transaction: t,
    });

    if (!order) {
      await t.rollback();
      return res.status(404).json({ error: "Order not found" });
    }

    const { admin_warehouse_id, user_warehouse_id, delivery_type } = req.body;

    await OrderDetail.update(
      {
        admin_warehouse_id,
        user_warehouse_id,
        delivery_type,
      },
      {
        where: {
          order_id: order.id,
          seller_id: user.id,
        },
        transaction: t,
      }
    );

    await t.commit();
    res
      .status(200)
      .json({ message: "Order & OrderDetails updated successfully" });
  } catch (error) {
    await t.rollback();
    res.status(500).json({ error: error.message });
  }
});

router.put("/:id/update-admin-status", upload.none(), authMiddleware, async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id: userId } = req.user;

    const user = await User.findByPk(userId);
    if (!user) {
      await t.rollback();
      return res.status(404).json({ error: "User not found" });
    }

    const order_details = await OrderDetail.findOne({
      where: { id: req.params.id },

      transaction: t,
    });

    if (!order_details) {
      await t.rollback();
      return res.status(404).json({ error: "Order not found" });
    }

    const { admin_pickup_status } = req.body;

    await OrderDetail.update(
      {
        admin_pickup_status,
        completed_date: new Date(),
      },
      {
        where: {
          id: req.params.id,
        },
        transaction: t,
      }
    );

    await t.commit();
    res
      .status(200)
      .json({ message: "Order updated successfully" });
  } catch (error) {
    await t.rollback();
    res.status(500).json({ error: error.message });
  }
});

// router.put("/:id/update", upload.none(), authMiddleware, async (req, res) => {
//   const t = await sequelize.transaction();
//   try {
//     const { id } = req.user;
//     const user = await User.findByPk(id);
//     if (!user) {
//       await t.rollback();
//       return res.status(404).json({ error: "User not found" });
//     }

//     // const order = await Order.findByPk(req.params.id);
// let whereCondition = { id: req.params.id };

//  let order =  await Order.findOne({
//         where: whereCondition,
//         include: [
//           { model: OrderDetail, as: "order_details", where: { seller_id: user.id }, include: { model: Product, as: "product" } },
//           { model: User, as: "customer" }
//         ]
//       });

//       //  return res.status(404).json({ order: order });

//     if (!order) {
//       await t.rollback();
//       return res.status(404).json({ error: "Order not found" });
//     }

//     const { admin_warehouse_id, user_warehouse_id, delivery_type } = req.body;

//     const orderData = {
//       admin_warehouse_id,
//       user_warehouse_id,
//       delivery_type,
//     };

//     await order.update(orderData, { transaction: t });

//     await t.commit();
//     res.status(200).json({ message: "Order updated successfully" });
//   } catch (error) {
//     await t.rollback();
//     return res.status(500).json({ error: error.message });
//   }
// });

router.put("/:id", upload.none(), authMiddleware, async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.user;
    const user = await User.findByPk(id);
    if (!user) {
      await t.rollback();
      return res.status(404).json({ error: "User not found" });
    }

    const order = await Order.findByPk(req.params.id);
    if (!order) {
      await t.rollback();
      return res.status(404).json({ error: "Order not found" });
    }

    const { type, tracking, delivery_status, payment_status } = req.body;
    if (delivery_status === "delivered") {
      // Get all order details for this order
      const orderDetails = await OrderDetail.findAll({
        where: { order_id: order.id },
        transaction: t,
      });
      // const sellerIds = new Set ();
      // Update num_sale for each product
      for (const item of orderDetails) {
        // sellerIds.add(item.seller_id);
        const product = await Product.findByPk(item.product_id, {
          transaction: t,
        });
        if (product) {
          await product.update(
            { num_sale: (product.num_sale || 0) + item.quantity },
            { transaction: t }
          );
        }
      }
      // const uniqueSellerIds = Array.from(sellerIds);
    }

    // const htmlTemplate = fs.readFileSync(
    //   path.join(__dirname, "./../template.html"),
    //   "utf8"
    // );

    // let sellerEmail = EmailTemplate.findOne({ where : { receiver: "seller", identifier : "order_delivered_email_to_seller" } });
    // const html = sellerEmail
    // .replace("[[shop_name]]", order.code)
    // .replace("[[order_code]]", order.code)
    // .replace("[[customer_name]]", order.code)
    // .replace("[[order_date]]", orderId)
    // .replace("[[delivery_date]]", orderId)
    // .replace("[[order_amount]]", orderId)
    // .replace("[[name]]", orderId);

    const orderData = {
      delivery_status,
      payment_status,
      tracking_code: tracking,
    };

    await order.update(orderData, { transaction: t });
    await t.commit();
    res.status(200).json({ message: "Order updated successfully" });
  } catch (error) {
    await t.rollback();
    return res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", authMiddleware, async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
    const { id: userId, user_type } = req.user;

    // 1️⃣ Validate user
    const user = await User.findByPk(userId, { transaction: t });
    if (!user) {
      await t.rollback();
      return res.status(404).json({ error: "User not found" });
    }

    // 2️⃣ Build where condition
    const whereCondition =
      user_type === "customer"
        ? { code: id } // customer can only provide order code
        : { id: id }; // admin can provide numeric ID

    // 3️⃣ Fetch order with details, items, and stock
    const order = await Order.findOne({
      where: whereCondition,
      include: [
        {
          model: OrderDetail,
          as: "order_details",
          include: {
            model: Item,
            as: "item",
            include: { model: ProductStock, as: "stock" },
          },
        },
      ],
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!order) {
      await t.rollback();
      return res.status(404).json({ error: "Order not found" });
    }

    // 4️⃣ Only admin or order owner can delete
    if (user_type !== "admin" && user_type !== "employee" && order.user_id !== userId) {
      await t.rollback();
      return res
        .status(403)
        .json({ error: "You are not authorized to delete this order" });
    }

    // 5️⃣ Restock products
    for (const detail of order.order_details) {
      const stockId = detail?.item?.stock?.id;
      if (stockId) {
        await ProductStock.increment("stock", {
          by: detail.quantity,
          where: { id: stockId },
          transaction: t,
        });
      }
    }

    // 6️⃣ Delete order details using numeric PK
    await OrderDetail.destroy({
      where: { order_id: order.id },
      transaction: t,
    });

    // 7️⃣ Delete order using numeric PK
    await Order.destroy({
      where: { id: order.id },
      transaction: t,
    });

    await t.commit();
    return res
      .status(200)
      .json({ message: "Order deleted and stock restored successfully" });
  } catch (err) {
    await t.rollback();
    console.error(err);
    return res
      .status(500)
      .json({ error: err.message || "Internal server error" });
  }
});

router.post("/checkout-confirm", async (req, res) => {
  const t = await sequelize.transaction();
  const shippingConfig = Number(process.env.SHIPPING_CONFIG);
  req.user = await checkAuth(req);
  try {
    const {
      cart,
      customer,
      payment_type,
      subtotal,
      total,
      discount = 0,
      order_token,
      coupon_id = null,
      auth_token = null,
    } = req.body;
    const token = order_token || uuidv4(); // frontend may pass to prevent duplicates

    if (!req?.user && !auth_token) {
      await t.rollback();
      return res.status(400).json({ error: "Sorry! Please try again letter." });
    }

    // Basic validations
    if (!cart || !Array.isArray(cart) || cart.length === 0) {
      await t.rollback();
      return res.status(400).json({ error: "Your cart is empty" });
    }
    if (req?.user) {
      const currentUser = await User.findByPk(req.user.id);
      if (!currentUser) {
        await t.rollback();
        return res.status(404).json({ error: "Logged-in user not found" });
      }
    }

    // Duplicate order protection: check by token first
    const existingByToken = await Order.findOne({
      where: { order_token: token },
      transaction: t,
      lock: t.LOCK.UPDATE,
    });
    if (existingByToken) {
      await t.rollback();
      return res.status(400).json({ message: "Duplicate order detected" });
    }

    const safeInt = (val) =>
      val === "" || val === undefined ? null : Number(val);
    const sellerIds = new Set();
    const orderItems = []; // push objects here
    let totalWeight = 0;
    let subTotal = 0;

    for (const cartItem of cart) {
      // Fetch product + flash deal
      const product = await Product.findOne({
        where: { id: cartItem.product_id },
        include: {
          model: FlashDealProduct,
          as: "flashDeal",
          include: { model: FlashDeal, as: "flash" },
        },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      // Fetch variant / item and its stock row
      const info = await Item.findOne({
        where: { id: cartItem.variant_id },
        include: { model: ProductStock, as: "stock" },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!product || !info) {
        await t.rollback();
        return res
          .status(400)
          .json({ message: `Product not found for ID ${cartItem.product_id}` });
      }

      // Check available stock
      const stockRow = info.stock;
      if (!stockRow || stockRow.stock < cartItem.qty) {
        const productName =
          product?.variant_product == 0 ? product.name : info?.skuCode;
        await t.rollback();
        return res
          .status(400)
          .json({ message: `Insufficient stock for ${productName}` });
      }

      // compute price (base + flash)
      let price = await getDiscountedPrice(
        info?.price,
        product?.discount_type || "amount",
        product?.discount,
        product?.discount_start_date,
        product?.discount_end_date
      );

      const isFlashDeal = await getDiscountedFlashDealProduct(
        product?.flashDeal?.flash?.start_date,
        product?.flashDeal?.flash?.end_date
      );

      if (isFlashDeal) {
        price = await getDiscountedPrice(
          info.price,
          product?.flashDeal?.discount_type || "amount",
          product?.flashDeal?.discount,
          product?.flashDeal?.flash?.start_date,
          product?.flashDeal?.flash?.end_date
        );
      }

      if (!price || price <= 0) {
        const productName =
          product?.variant_product == 0 ? product.name : info?.skuCode;
        await t.rollback();
        return res
          .status(400)
          .json({ message: `Invalid price for ${productName}` });
      }

      // accumulate seller ids and items

      const itemData = {
        seller_id: product.user_id,
        product_id: product.id,
        variation: info.id,
        price: parseFloat(Number(price).toFixed(2)),
        tax: product.tax,
        quantity: Number(cartItem.qty) || 1,
        shipping_type: "home_delivery",
        stock_id: stockRow.id,
        has_shipping: product.shipping_type !== "free_shipping" ? 1 : 0,
        weight: Number(product.weight) || 0,
      };

      orderItems.push(itemData);

      // multiply price by qty for subtotal
      subTotal += itemData.price * itemData.quantity;

      // multiply weight by qty (use product.weight, fallback 0)
      if (product.shipping_type !== "free_shipping") {
        totalWeight += (Number(product.weight) || 0) * itemData.quantity;
        sellerIds.add(product.user_id);
      }
    }

    // Validate customer address
    // if (!customer?.address || !customer?.district_id || !customer?.division_id || !customer?.first_name || !customer?.last_name || !customer?.union_id || !customer?.upazilla_id || !customer?.phone) {
    //   await t.rollback();
    //   return res.status(400).json({ message: `Customer address, division, district, union, upazilla, first name, last name and phone number are required.` });
    // }

    let area;
    if (shippingConfig === 1) {
      if (
        !customer?.address ||
        !customer?.state_id ||
        !customer?.country_id ||
        !customer?.first_name ||
        !customer?.city_id ||
        !customer?.phone
      ) {
        await t.rollback();
        return res.status(400).json({
          message: `Customer address, country, state, city, first name, last name and phone number are required.`,
        });
      }

      area = await Area.findOne({
        where: { country_id: customer.country_id },
        include: {
          model: AreaValue,
          as: "area_values",
          where: { state_id: customer.state_id },
        },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
    } else {
      // Validate customer address
      if (
        !customer?.address ||
        !customer?.district_id ||
        !customer?.division_id ||
        !customer?.first_name ||
        !customer?.last_name ||
        !customer?.union_id ||
        !customer?.upazilla_id ||
        !customer?.phone
      ) {
        await t.rollback();
        return res.status(400).json({
          message: `Customer address, division, district, union, upazilla, first name, last name and phone number are required.`,
        });
      }

      area = await Area.findOne({
        where: { division_id: customer.division_id },
        include: {
          model: AreaValue,
          as: "area_values",
          where: { district_id: customer.district_id },
        },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
    }

    // Lookup area config
    // area = await Area.findOne({
    //   where: { division_id: customer.division_id },
    //   include: { model: AreaValue, as: "area_values", where: { district_id: customer.district_id } },
    //   transaction: t,
    //   lock: t.LOCK.UPDATE
    // });

    if (!area) {
      await t.rollback();
      return res
        .status(400)
        .json({ message: `Shipping configuration not done yet.` });
    }

    const sellerPackages = await SellerPackagePayment.findAll({
      where: {
        user_id: Array.from(sellerIds),
        approval: 1, // or whatever status indicates active package
      },
      transaction: t,
    });
    const sellerCommissionMap = {};
    sellerPackages.forEach((sp) => {
      sellerCommissionMap[sp.user_id] = sp?.commission || 0;
    });

    const sellerWiseData = {};
    for (const item of orderItems) {
      if (!sellerWiseData[item.seller_id]) {
        sellerWiseData[item.seller_id] = { totalWeight: 0, items: [] };
      }

      if (item.has_shipping) {
        sellerWiseData[item.seller_id].totalWeight +=
          item.weight * item.quantity;
      }

      sellerWiseData[item.seller_id].items.push(item);
    }

    let totalShipping = 0;
    for (const sellerId in sellerWiseData) {
      const { totalWeight, items } = sellerWiseData[sellerId];

      // if (totalWeight <= 0) continue;
      const sellerShipping = await calculateShipping(
        totalWeight,
        Number(area.after_weight) || 1,
        Number(area.extra_price) || 0,
        Number(area.price) || 0
      );

      const shippableItems = items.filter((i) => i.has_shipping === 1);
      const perItemCharge =
        shippableItems.length > 0 ? sellerShipping / shippableItems.length : 0;
      for (const item of shippableItems) {
        item.shipping_charge = parseFloat(perItemCharge.toFixed(2));
        totalShipping += item.shipping_charge;
      }

      for (const item of items.filter((i) => !i.has_shipping)) {
        item.shipping_charge = 0;
      }
    }
    if (req?.user) {
      if (coupon_id) {
        const existing = await CouponUsage.findOne({
          where: { user_id: req.user.id, coupon_id },
          transaction: t,
        });

        if (!existing) {
          await CouponUsage.create(
            { user_id: req.user.id, coupon_id },
            { transaction: t }
          );
        }
      }
    }

    const numericDiscount = Number(discount) || 0;
    const grandTotal = Number(
      (totalShipping + subTotal - numericDiscount).toFixed(2)
    );

    // Save address if not exists
    // const isExistAddress = await Address.findOne({
    //   where: {
    //     user_id: req.user.id,
    //     division_id: safeInt(customer.division_id),
    //     district_id: safeInt(customer.district_id),
    //     upazilla_id: safeInt(customer.upazilla_id),
    //     union_id: safeInt(customer.union_id),
    //   },
    //   transaction: t,
    //   lock: t.LOCK.UPDATE
    // });
    let isExistAddress;
    if (req?.user) {
      if (shippingConfig === 1) {
        isExistAddress = await Address.findOne({
          where: {
            user_id: req.user.id,
            country_id: safeInt(customer.country_id),
            state_id: safeInt(customer.state_id),
            city_id: safeInt(customer.city_id),
          },
          transaction: t,
          lock: t.LOCK.UPDATE,
        });
      } else {
        isExistAddress = await Address.findOne({
          where: {
            user_id: req.user.id,
            division_id: safeInt(customer?.division_id),
            district_id: safeInt(customer?.district_id),
            upazilla_id: safeInt(customer?.upazilla_id),
            union_id: safeInt(customer?.union_id),
          },
          transaction: t,
          lock: t.LOCK.UPDATE,
        });
      }

      if (!isExistAddress) {
        await Address.create(
          {
            user_id: req.user.id,
            shipping_name: `${customer.first_name} ${customer.last_name}`,
            phone: customer.phone || null,
            address: customer.address,
            division_id: safeInt(customer.division_id),
            district_id: safeInt(customer.district_id),
            upazilla_id: safeInt(customer.upazilla_id),
            union_id: safeInt(customer.union_id),
            country_id: safeInt(customer?.country_id),
            state_id: safeInt(customer?.state_id),
            city_id: safeInt(customer?.city_id),
          },
          { transaction: t }
        );
      }
    }

    const shippingAddress = {
      name: `${customer.first_name} ${customer.last_name}`,
      email: customer.email,
      phone: customer.phone || null,
      address: customer.address,
      division: customer.division,
      district: customer.district,
      upazilla: customer.upazilla,
      union: customer.union,
      country: customer?.country,
      state: customer?.state,
      city: customer?.city,
      postal_code: customer?.postal_code || "",
    };

    // Create order with order_token to avoid duplicates
    const order = await Order.create(
      {
        user_id: req?.user ? req?.user?.id : null,
        guest_id: req?.user ? null : auth_token,
        grand_total: grandTotal,
        coupon_discount: numericDiscount,
        shipping_amount: totalShipping,
        sub_total: subTotal,
        shipping_address: JSON.stringify(shippingAddress),
        division_id: safeInt(customer.division_id),
        district_id: safeInt(customer.district_id),
        upazilla_id: safeInt(customer.upazilla_id),
        union_id: safeInt(customer.union_id),
        order_from: "web",
        date: Math.floor(Date.now() / 1000),
        code: await generateOrderCode(true),
        payment_type:
          payment_type === "cod" ? "cash_on_delivery" : payment_type,
        order_token: token,
        payment_session_id: token,
        // payment_status: 'pending',
        additional_info: customer?.note || "",
      },
      { transaction: t }
    );

    // Insert order details and decrement stock
    for (const it of orderItems) {
      const info = await Item.findOne({
        where: { id: it.variation },
        include: { model: ProductStock, as: "stock" },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      const product = await Product.findOne({
        where: { id: it.product_id },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      const commissionRate = sellerCommissionMap[it.seller_id] || 0;
      const commissionAmount = (it.price * it.quantity * commissionRate) / 100;
      await OrderDetail.create(
        {
          order_id: order.id,
          seller_id: it.seller_id,
          product_id: it.product_id,
          item_id: it.variation,
          variation:
            product?.variant_product == 1 ? info?.skuCode || null : null,
          price: it.price,
          tax: it.tax || 0,
          quantity: it.quantity,
          shipping_type: it.shipping_type,
          shipping_cost: it.shipping_charge,
          commission_calculated: commissionAmount,
        },
        { transaction: t }
      );

      // decrement stock
      await ProductStock.decrement("stock", {
        by: it.quantity,
        where: { id: info.stock.id },
        transaction: t,
      });
    }

    await t.commit();
    return res.status(200).json({
      message: "Order created successfully",
      order_id: order.id,
      order_token: token,
    });
  } catch (err) {
    await t.rollback();
    console.error(err);
    return res
      .status(500)
      .json({ error: err.message || "Internal server error" });
  }
});

router.post("/pos", authMiddleware, async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const {
      add_new_address,
      customer_id,
      cart,
      sub_total,
      discount_amount,
      shipping_amount,
      total,
      name,
      email,
      address,
      division_id,
      district_id,
      upazilla_id,
      union_id,
      division,
      district,
      upazilla,
      union,
      phone,
    } = req.body;

    const safeInt = (val) => (val === "" || val === undefined ? null : val);
    let userId = safeInt(customer_id); // initial assumption

    // 1️⃣ Handle address and user creation logic
    if (add_new_address) {
      // check if given customer exists
      let customerUser = userId ? await User.findByPk(userId) : null;

      // if no customer found, create new one
      if (!customerUser) {
        let finalEmail = email;
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(
          "defaultPassword123",
          saltRounds
        );

        // No email → generate fake
        if (!finalEmail) {
          const randomId = Math.random().toString(36).substring(2, 8);
          finalEmail = `guest_${randomId}@noemail.local`;
        } else {
          // If email exists → duplicate with suffix
          const existing = await User.findOne({ where: { email: finalEmail } });
          if (existing) {
            const randomSuffix = Math.random().toString(36).substring(2, 6);
            const [namePart, domainPart] = finalEmail.split("@");
            finalEmail = `${namePart}_${randomSuffix}@${domainPart}`;
          }
        }

        // Create the new customer user
        customerUser = await User.create(
          {
            name: name || "Guest User",
            email: finalEmail,
            phone: phone || null,
            password: hashedPassword,
            address,
            user_type: "customer",
          },
          { transaction: t }
        );

        userId = customerUser.id;
      }

      // ✅ Create new address for this user
      await Address.create(
        {
          user_id: userId,
          shipping_name: name || "Guest User",
          phone: phone || null,
          address,
          division_id: safeInt(division_id),
          district_id: safeInt(district_id),
          upazilla_id: safeInt(upazilla_id),
          union_id: safeInt(union_id),
        },
        { transaction: t }
      );
    }

    // 2️⃣ Validate logged-in user (who’s placing the POS order)
    const currentUser = await User.findByPk(req.user.id);
    if (!currentUser) {
      await t.rollback();
      return res.status(404).json({ error: "Logged-in user not found" });
    }

    // 3️⃣ Check stock availability
    for (const item of cart) {
      const stock = await ProductStock.findOne({
        where: { id: item.stock_id },
      });
      if (!stock) {
        await t.rollback();
        return res
          .status(400)
          .json({ message: `Stock not found for ID ${item.stock_id}` });
      }
      if (stock.stock < item.qty) {
        await t.rollback();
        return res
          .status(400)
          .json({ message: `Insufficient stock for ${item.variant}` });
      }
    }

    // 4️⃣ Get seller info
    const firstProduct = await Product.findOne({
      where: { id: cart[0].product_id },
    });
    if (!firstProduct) {
      await t.rollback();
      return res.status(400).json({ message: "Invalid product in cart" });
    }

    // 5️⃣ Prepare shipping address JSON
    const shippingAddress = {
      name,
      email,
      address,
      phone,
      division,
      district,
      upazilla,
      union,
    };

    // 6️⃣ Create Order
    const order = await Order.create(
      {
        user_id: userId,
        seller_id: firstProduct.seller_id,
        grand_total: total,
        coupon_discount: discount_amount,
        shipping_amount,
        sub_total,
        shipping_address: JSON.stringify(shippingAddress),
        division_id: safeInt(division_id),
        district_id: safeInt(district_id),
        upazilla_id: safeInt(upazilla_id),
        union_id: safeInt(union_id),
        order_from: "pos",
        date: Math.floor(Date.now() / 1000),
        code: await generateOrderCode(true),
        payment_status: "paid",
        payment_type: "cash",
        delivery_status: "delivered",
      },
      { transaction: t }
    );

    // 7️⃣ Create Order Items
    for (const item of cart) {
      const stock = await ProductStock.findOne({
        where: { id: item.stock_id },
      });

      await OrderDetail.create(
        {
          order_id: order.id,
          seller_id: firstProduct.seller_id,
          product_id: item.product_id,
          stock_id: item.stock_id,
          item_id: stock.item_id,
          quantity: item.qty,
          tax: item.tax || 0,
          variation: stock?.variant || null,
          price: item.price,
        },
        { transaction: t }
      );

      // reduce stock
      await ProductStock.decrement("stock", {
        by: item.qty,
        where: { id: item.stock_id },
        transaction: t,
      });
    }

    await t.commit();
    return res.status(200).json({
      message: "Order created successfully",
      order_id: order.id,
      customer_user_id: userId,
    });
  } catch (err) {
    await t.rollback();
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
});

export default router;
