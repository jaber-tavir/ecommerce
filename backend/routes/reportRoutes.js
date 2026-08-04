import express from "express";
import multer from "multer";
import { Op, fn, col, literal } from "sequelize";
import models from "../models/index.js";
const { Seller, Order, Rider, User, Shop, ProductStock, Product, StockReport, MainProduct, Item, ProductTranslation, Warehouse, OrderDetail } = models;
const router = express.Router();
import { sequelize } from "../config/db.js";

const upload = multer();


// router.get("/stock", async (req, res) => {
//     try {
//         const { id } = req.user;
//         const user = await User.findByPk(id);
//         if (!user) return res.status(404).json({ error: "User not found" });

//         const { search, page = "1", per_page = "10" } = req.query;
//         const { status } = req.params;

//         const pageNumber = parseInt(page, 10);
//         const pageSize = parseInt(per_page, 10);

//         // Build filter for Product table
//         let productWhere = { approved: 1 };

//         if (search && search.trim() !== "") {
//             productWhere.name = { [Op.like]: `%${search}%` };
//         }

//         const mainProducts = await MainProduct.findAll({
//             include: [
//                 {
//                     model: Product,
//                     as: "product",
//                     where: productWhere, // <-- filter applied here
//                     include: [
//                         { model: ProductTranslation, as: "translations" },
//                         { model: User, as: "user" },
//                     ],
//                     required: true, // <-- important: ensures only MainProducts with matching Products are returned
//                 },
//                 {
//                     model: Item,
//                     as: "items",
//                     include: [
//                         { model: ProductStock, as: "stock" },
//                         { model: StockReport, as: "stockReports" },
//                     ],
//                 },
//             ],
//             limit: pageSize,
//             offset: (pageNumber - 1) * pageSize,
//             order: [["id", "DESC"]],
//         });

//         const total = await MainProduct.count({
//             include: [
//                 {
//                     model: Product,
//                     as: "product",
//                     where: productWhere,
//                     required: true,
//                 },
//             ],
//         });

//         return res.json({ data: mainProducts, total });
//     } catch (err) {
//         res.status(500).json({ error: err.message });
//     }
// });


router.get("/stock", async (req, res) => {
  
  try {
    const { id } = req.user;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: "User not found" });

    const { search, page = "1", per_page = "10" } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    // Build filter for Product table
    let productWhere = { approved: 1 };
    if (search && search.trim() !== "") {
      productWhere.name = { [Op.like]: `%${search}%` };
    }

    if(req?.user?.user_type !== "admin"){
        productWhere.user_id = id;
    }

    // Fetch main products
    const mainProducts = await MainProduct.findAll({
      include: [
        {
          model: Product,
          as: "product",
          where: productWhere,
          include: [
            { model: ProductTranslation, as: "translations" },
            { model: User, as: "user" },
          ],
          required: true,
        },
        {
          model: Item,
          as: "items",
          include: [
            { model: ProductStock, as: "stock" },
            { model: StockReport, as: "stockReports" },
          ],
        },
      ],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
    });

    // Collect all warehouse IDs from JSON
    const warehouseIdsSet = new Set();
    mainProducts.forEach(mp => {
      mp.items?.forEach(item => {
        const stocks = JSON.parse(item.warehouse_stocks || "[]");
        stocks.forEach(s => {
          if (s.warehouse_id) warehouseIdsSet.add(Number(s.warehouse_id));
        });
      });
    });

    const warehouseIds = [...warehouseIdsSet];

    // Fetch warehouse names
    const warehouses = await Warehouse.findAll({
      where: { id: warehouseIds },
      attributes: ["id", "title"],
      raw: true,
    });

    const warehouseMap = {};
    warehouses.forEach(w => {
      warehouseMap[w.id] = w.title;
    });

    // Attach warehouse names to each item
    mainProducts.forEach(mp => {
      mp.items?.forEach(item => {
        const stocks = JSON.parse(item.warehouse_stocks || "[]");
        item.setDataValue(
          "warehouse",
          stocks.map(s => ({
            ...s,
            warehouse_name: warehouseMap[s.warehouse_id] || "N/A",
          }))
        );
      });
    });

    // Total count
    const total = await MainProduct.count({
      include: [
        {
          model: Product,
          as: "product",
          where: productWhere,
          required: true,
        },
      ],
    });

    return res.json({ data: mainProducts, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/pickup-stock", async (req, res) => {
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
      seller_id
    } = req.query;


    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    let whereCondition = {
      "$OrderDetail.admin_pickup_status$": "completed",
      "$OrderDetail.rider_assign_status$": 1,
      "$OrderDetail.pickup_status$": "received",
      // "$OrderDetail.rider_id$": ,
    };

    if (start_date && end_date) {
      whereCondition["$OrderDetail.completed_date$"] = {
        [Op.between]: [start_date, end_date],
      };
    }

    if (rider_id) {
      whereCondition["$OrderDetail.rider_id$"] = rider_id
    }

    if (seller_id) {
      whereCondition["$OrderDetail.seller_id$"] = seller_id
    }

    const riders = await Rider.findAll({
      subQuery: false,
      where: { status: 1 },
      attributes: ['id', 'full_name'],
      required: true,

    });

    const sellers = await User.findAll({

      where: { user_type: "seller" },
      attributes: ['id', 'name'],
      required: true,
      include: [
        { model: Shop, as: "shop" },
      ],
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

    const totalRows = await OrderDetail.findAll({
      where: whereCondition,
      attributes: ["order_id", "seller_id"],
      raw: true,
    });

    const total = totalRows.length;

    res.json({
      data: values,
      riders: riders,
      sellers: sellers,
      total,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get("/seller", async (req, res) => {
  try {
    const { page = "1", per_page = "10", search } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    // Base seller filter
    let sellerWhere = { user_type: "seller", status: 'active' };
    if (search && search.trim() !== "") {
      sellerWhere.name = { [Op.like]: `%${search}%` };
    }

    // Get total number of sellers (for pagination)
    const totalSellers = await User.count({ where: sellerWhere });

    // Fetch paginated sellers with total sold
    const sellers = await User.findAll({
      where: sellerWhere,
      attributes: [
        "id",
        "name",
        "email",
        // total sold per seller
        [
          literal(`(
            SELECT COALESCE(SUM(od.quantity), 0)
            FROM order_details AS od
            INNER JOIN orders AS o ON od.order_id = o.id
            INNER JOIN products AS p ON od.product_id = p.id
            WHERE o.delivery_status = 'delivered' AND p.user_id = User.id
          )`),
          "total_sold",
        ],
      ],
      include: { model: Shop, as: 'shop' },
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
    });

    return res.json({
      data: sellers,
      total: totalSellers,
      page: pageNumber,
      per_page: pageSize,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get("/order", async (req, res) => {
  try {
    const { page = "1", per_page = "10", search } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    // Base filter for products
    let productWhere = { approved: 1 };
    if (search && search.trim() !== "") {
      productWhere.name = { [Op.like]: `%${search}%` };
    }

    // Get total products (for pagination)
    const totalProducts = await Product.count({ where: productWhere });

    // Fetch products with total sold (from delivered orders)
    const products = await Product.findAll({
      where: productWhere,
      attributes: [
        "id",
        "name",
        "thumbnail_img",
        "user_id",
        // total sold for this product
        [
          literal(`(
            SELECT COALESCE(SUM(od.quantity), 0)
            FROM order_details AS od
            INNER JOIN orders AS o ON od.order_id = o.id
            WHERE od.product_id = Product.id AND o.delivery_status = 'delivered'
          )`),
          "total_sold",
        ],
      ],
      include: [
        { model: ProductTranslation, as: "translations" },
        { model: User, as: "user", attributes: ["id", "name", "email"] },
      ],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
    });

    return res.json({
      data: products,
      total: totalProducts,
      page: pageNumber,
      per_page: pageSize,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/blocked', async (req, res) => {
  try {
    const { page = "1", per_page = "10", search } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    // Base filter: blocked users
    let whereCondition = { status: "blocked" }; // or { is_blocked: true }

    if (search && search.trim() !== "") {
      whereCondition[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }

    // Total blocked users
    const total = await User.count({ where: whereCondition });

    // Fetch blocked users with pagination
    const blockedUsers = await User.findAll({
      where: whereCondition,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
    });

    return res.json({
      data: blockedUsers,
      total,
      page: pageNumber,
      per_page: pageSize,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
})


export default router;