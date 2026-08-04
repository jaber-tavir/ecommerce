import express from "express";
import { Op, literal, col, fn } from "sequelize";
import { sequelize } from "../config/db.js";
import Category from "../models/category.js";
import Product from "../models/product.js";
import MainProduct from "../models/main_product.js";
import ProductStock from "../models/product_stock.js";
import StockReport from "../models/stock_report.js";
import models from "../models/index.js";
import Item from "../models/item.js";
import redisClient from "../config/redis.js"; // your Redis connection
import { v4 as uuidv4 } from "uuid";
import ProductTranslation from "../models/product_translation.js";
import Page from "../models/page.js";
import multer from "multer";
import path from "path";
import stripe from 'stripe';
import checkout from "@paypal/checkout-server-sdk";
import bcrypt from "bcryptjs";

import { sendEmail } from "../utils/email.js";
import { checkAuth } from "../utils/commonHelper.js";
import Wishlist from "../models/wishlist.js";
import { extractFeatures, cosineSimilarity2D } from "../utils/featureExtractor.js";
import fs from "fs";
const {
  Shop,
  Address,
  Seller,
  BankDetail,
  Brand,
  User,
  FlashDealProduct,
  FlashDeal,
  CategoryTranslation,
  BrandTranslation,
  Review,
  Area,
  AreaValue,
  Order,
  OrderDetail,
  PaymentMethod,
  Setting,
  EmailTemplate,
  SellerPackagePayment,
  SellerPackagePaymentHistory,
  Color

} = models;

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});
const router = express.Router();

const getStripeInstance = async () => {
  try {
    const stripeConfig = await PaymentMethod.findOne({
      where: { name: "stripe", active: 1 }
    });

    if (!stripeConfig) {
      throw new Error('Stripe config not found');
    }

    const keys = JSON.parse(stripeConfig.identifier);
    const secretKey = keys[1]; // sk_test_... is always second
    return stripe(secretKey);
  } catch (error) {
    console.error('Error getting Stripe instance:', error);
    throw error;
  }
};
const getPaypalInstance = async () => {
  try {
    const paypalConfig = await PaymentMethod.findOne({
      where: { name: "paypal", active: 1 }
    });

    if (!paypalConfig) throw new Error('Paypal config not found');

    const keys = JSON.parse(paypalConfig.identifier);
    const PAYPAL_CLIENT_ID = keys[0];
    const PAYPAL_SECRET = keys[1];
    let environment;

    if (process.env.PAYPAL_MODE === "live") {
      environment = new checkout.core.LiveEnvironment(PAYPAL_CLIENT_ID, PAYPAL_SECRET);
      return new checkout.core.PayPalHttpClient(environment);
    }
    environment = new checkout.core.SandboxEnvironment(PAYPAL_CLIENT_ID, PAYPAL_SECRET);
    return new checkout.core.PayPalHttpClient(environment);
  } catch (error) {
    console.error('Error getting paypal instance:', error);
    throw error;
  }
};
const getZeprapayInstance = async () => {
  try {
    const zeprapayConfig = await PaymentMethod.findOne({
      where: { name: "zeprapay", active: 1 }
    });

    if (!zeprapayConfig) throw new Error('Zeprapay config not found');
    const keys = JSON.parse(zeprapayConfig.identifier);
    return keys;
  } catch (error) {
    console.error('Error getting paypal instance:', error);
    throw error;
  }
};

router.post("/payment/ssl/:status", express.urlencoded({ extended: true }), async (req, res) => {
  try {
    const { val_id, tran_id } = req.body;
    const { status } = req.params;
    if (status) {
      const allowed = ["success", "fail", "cancel", "ipn"];
      if (!allowed.includes(status)) {
        return res.redirect(process.env.FRONT_DOMAIN + `/`);
      }

      if (status === 'success' || status === 'fail') {
        const sslConfig = await PaymentMethod.findOne({ where: { name: "sslcommerz" } });
        const keys = JSON.parse(sslConfig.identifier);
        const store_id = keys[0];
        const store_pass = keys[1];

        const validateURL =
          `https://sandbox.sslcommerz.com/validator/api/validationserverAPI.php?` +
          `val_id=${val_id}&store_id=${store_id}&store_passwd=${store_pass}&format=json`;

        const validation = await fetch(validateURL);
        const data = await validation.json();

        if (data.status === "VALID" || data.status === "VALIDATED") {
          await Order.update(
            {
              payment_status: "paid",
              payment_type: "sslcommerz",
              // transaction_id: data.tran_id,
              // bank_tran_id: data.bank_tran_id,
              // payment_details: JSON.stringify(data),
            },
            { where: { payment_session_id: tran_id } }
          );

          return res.redirect(process.env.FRONT_DOMAIN + `/payment/success/${tran_id}`);
        }
        return res.redirect(process.env.FRONT_DOMAIN + `/payment/failure/${tran_id}`);
      }
    }
    return res.redirect(process.env.FRONT_DOMAIN + `/`);

  } catch (err) {
    return res.redirect(process.env.FRONT_DOMAIN + `/`);
  }
});

router.get('/payment/stripe/checkout-session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    if (!sessionId) {
      return res.redirect(process.env.FRONT_DOMAIN + `/`);
    }

    // Get Stripe instance with secret key from database
    const stripeInstance = await getStripeInstance();
    const session = await stripeInstance.checkout.sessions.retrieve(sessionId);
    const order = await Order.findOne({
      where: { payment_session_id: sessionId },
    });

    if (!order) throw new Error("Order not found");

    if (session && session.payment_status === 'paid') {
      await order.update({
        payment_status: "paid",
        payment_type: "stripe",
      });

      if (order.order_from === "app") return res.redirect(`${process.env.DOMAIN}/payment-redirect.html?token=${sessionId}`);

      return res.redirect(process.env.FRONT_DOMAIN + `/payment/success/${sessionId}`);
    }
    if (order.order_from === "app") return res.redirect(`${process.env.DOMAIN}/payment-redirect.html?token=${sessionId}`);

    return res.redirect(process.env.FRONT_DOMAIN + `/payment/failure/${sessionId}`);
  } catch (error) {
    return res.redirect(process.env.FRONT_DOMAIN + `/`);
  }
});

router.get('/payment/seller/stripe/checkout-session/:sessionId', async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { sessionId } = req.params;

    if (!sessionId) {
      await t.rollback();
      return res.redirect(process.env.FRONT_DOMAIN + `/`);
    }

    // Get Stripe instance with secret key from database
    const stripeInstance = await getStripeInstance();
    const session = await stripeInstance.checkout.sessions.retrieve(sessionId);
    const sellerPackageHistory = await SellerPackagePaymentHistory.findOne({ where: { payment_session_id: sessionId } });

    if (!sellerPackageHistory) throw new Error("History not found");
    if (session && session.payment_status === 'paid') {
      const packageData = {
        user_id: sellerPackageHistory?.user_id,
        seller_package_id: sellerPackageHistory?.seller_package_id,
        approval: 1,
        payment_method: sellerPackageHistory?.payment_method,
        offline_payment: 2,
        product_upload_limit: sellerPackageHistory?.product_upload_limit || 0,
        commission: sellerPackageHistory?.commission || 0,
        duration: sellerPackageHistory?.duration,
        transaction_id: sellerPackageHistory?.transaction_id,
        reciept: sellerPackageHistory?.payment_session_id,
      };
      let existing = await SellerPackagePayment.findOne({
        where: { user_id: sellerPackageHistory?.user_id },
        transaction: t
      });


      if (existing) {
        await existing.update(packageData, { transaction: t });
      } else {
        await SellerPackagePayment.create(packageData, { transaction: t });
      }

      await sellerPackageHistory.update({ approval: 1 }, { transaction: t })
      await t.commit();
      if (sellerPackageHistory.order_from === "app") return res.redirect(`${process.env.DOMAIN}/payment-redirect.html?token=${sessionId}&type=seller`);
      return res.redirect(process.env.FRONT_DOMAIN + `/seller/package/payment`);
    }

    await t.rollback();
    if (sellerPackageHistory.order_from === "app") return res.redirect(`${process.env.DOMAIN}/payment-redirect.html?token=${sessionId}&type=seller`);
    return res.redirect(process.env.FRONT_DOMAIN + `/`);
  } catch (error) {
    await t.rollback();
    return res.redirect(process.env.FRONT_DOMAIN + `/`);
  }
});

router.get('/payment/stripe/cancel', async (req, res) => {
  return res.redirect(process.env.FRONT_DOMAIN + `/`);
});

router.get('/payment/paypal/cancel', async (req, res) => {
  return res.redirect(process.env.FRONT_DOMAIN + `/`);
});

router.get('/payment/digital/mobile/cancel', async (req, res) => {
  const type = req.query.type;
  return type ? res.redirect(`${process.env.DOMAIN}/payment-redirect.html?type=seller`) : res.redirect(`${process.env.DOMAIN}/payment-redirect.html`);
});

router.get("/payment/paypal/capture-paypal-order", async (req, res) => {
  try {
    const { token } = req.query;
    if (!token) {
      return res.redirect(process.env.FRONT_DOMAIN + `/`);
    }

    const request = new checkout.orders.OrdersCaptureRequest(token);
    request.requestBody({});

    const client = await getPaypalInstance();
    const capture = await client.execute(request);
    const order = await Order.findOne({
      where: { payment_session_id: token },
    });

    if (!order) throw new Error("Order not found");

    if (capture && capture.result.status === 'COMPLETED') {
      await order.update({
        payment_status: "paid",
        payment_type: "paypal",
      });

      if (order.order_from === "app") return res.redirect(`${process.env.DOMAIN}/payment-redirect.html?token=${token}`);

      return res.redirect(process.env.FRONT_DOMAIN + `/payment/success/${token}`);
    }
    if (order.order_from === "app") return res.redirect(`${process.env.DOMAIN}/payment-redirect.html?token=${token}`);

    return res.redirect(process.env.FRONT_DOMAIN + `/payment/failure/${token}`);
  } catch (err) {
    console.error(err);
    return res.redirect(process.env.FRONT_DOMAIN + `/`);
  }
});

router.get("/payment/seller/paypal/capture-paypal-order", async (req, res) => {
  try {
    const t = await sequelize.transaction();
    const { token } = req.query;
    if (!token) {
      await t.rollback();
      return res.redirect(process.env.FRONT_DOMAIN + `/`);
    }

    const request = new checkout.orders.OrdersCaptureRequest(token);
    request.requestBody({});

    const client = await getPaypalInstance();
    const capture = await client.execute(request);
    const sellerPackageHistory = await SellerPackagePaymentHistory.findOne({ where: { payment_session_id: token } });
    if (!sellerPackageHistory) throw new Error("Package not found");
    if (capture && capture.result.status === 'COMPLETED') {
      const packageData = {
        user_id: sellerPackageHistory?.user_id,
        seller_package_id: sellerPackageHistory?.seller_package_id,
        approval: 1,
        payment_method: sellerPackageHistory?.payment_method,
        offline_payment: 2,
        product_upload_limit: sellerPackageHistory?.product_upload_limit || 0,
        commission: sellerPackageHistory?.commission || 0,
        duration: sellerPackageHistory?.duration,
        transaction_id: sellerPackageHistory?.transaction_id,
        reciept: sellerPackageHistory?.payment_session_id,
      };
      let existing = await SellerPackagePayment.findOne({
        where: { user_id: sellerPackageHistory?.user_id },
        transaction: t
      });


      if (existing) {
        await existing.update(packageData, { transaction: t });
      } else {
        await SellerPackagePayment.create(packageData, { transaction: t });
      }

      await sellerPackageHistory.update({ approval: 1 }, { transaction: t })
      await t.commit();
      if (sellerPackageHistory.order_from === "app") return res.redirect(`${process.env.DOMAIN}/payment-redirect.html?token=${token}&type=seller`);
      return res.redirect(process.env.FRONT_DOMAIN + `/seller/package/payment`);
    }
    await t.rollback();
    if (sellerPackageHistory.order_from === "app") return res.redirect(`${process.env.DOMAIN}/payment-redirect.html?token=${token}&type=seller`);
    return res.redirect(process.env.FRONT_DOMAIN + `/`);
  } catch (err) {
    await t.rollback();
    console.error(err);
    return res.redirect(process.env.FRONT_DOMAIN + `/`);
  }
});

router.get('/payment/zeprapay/checkout-session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    if (!sessionId) {
      return res.redirect(process.env.FRONT_DOMAIN + `/`);
    }
    const client = await getZeprapayInstance();
    const response = await fetch("https://api.zeprapay.online/api/users/check-payment", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        key: client?.[0],
        secrete: client?.[1],
        session_id: sessionId
      }),
    })
    const session = await response.json();
    const order = await Order.findOne({
      where: { payment_session_id: sessionId },
    });

    if (!order) throw new Error("Order not found");

    if (session && session?.payment_status === 'success' && session?.exists === true) {
      await order.update({
        payment_status: "paid",
        payment_type: "zeprapay",
      });
      if (order.order_from === "app") return res.redirect(`${process.env.DOMAIN}/payment-redirect.html?token=${sessionId}`);

      return res.redirect(process.env.FRONT_DOMAIN + `/payment/success/${sessionId}`);
    }
    if (order.order_from === "app") return res.redirect(`${process.env.DOMAIN}/payment-redirect.html?token=${sessionId}`);

    return res.redirect(process.env.FRONT_DOMAIN + `/payment/failure/${sessionId}`);
  } catch (error) {
    console.log(error)
    return res.redirect(process.env.FRONT_DOMAIN + `/`);
  }
});

router.post("/get-category-product", async (req, res) => {
  req.user = await checkAuth(req);
  try {

    const {
      category_slug: slug,
      search,
      page = 1,
      per_page = 10,
      brands = [],
      price_range,
      sort_by,
      search_from = null
    } = req.body;



    if (!slug && brands.length === 0 && !search_from) return res.status(400).json({ error: "Slug is required" });

    // 🔹 Get category
    const category = await Category.findOne({ where: { slug } });
    // if (!category) return res.status(404).json({ error: "Category not found" });

    // 🔹 Base product filters
    const productWhere = { approved: 1, published: 1 };

    if (category?.level === 0) productWhere.category_id = category.id;
    else if (category?.level === 1) productWhere.sub_category_id = category.id;
    else if (category?.level === 2) productWhere.child_category_id = category.id;

    // 🔹 Apply brand filter if provided
    if (brands.length > 0) {
      const brandRecords = await Brand.findAll({
        where: { slug: { [Op.in]: brands } },
        attributes: ["id"],
      });
      const brandIds = brandRecords.map(b => b.id);
      if (brandIds.length > 0) productWhere.brand_id = { [Op.in]: brandIds };
    }

    // 🔹 Apply search filter
    // if (search) {
    //   productWhere["$translations.title$"] = { [Op.like]: `%${search}%` };
    // }

    let itemInclude = {
      model: Item,
      as: "items",
      required: true,
      include: [{ model: ProductStock, as: "stock" }],
    };
    // 🔹 Apply price range
    if (price_range && Array.isArray(price_range) && price_range.length === 2) {
      const [min, max] = price_range;
      itemInclude.where = { price: { [Op.between]: [min, max] } };
    }

    // 🔹 Pagination setup
    // const offset = (page - 1) * per_page;
    // const limit = parseInt(per_page, 10);
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    // 🔹 Sorting setup
    // let order = [["created_at", "DESC"]];
    // if (sort_by === "1") order = [[{ model: Item, as: "items" }, "price", "ASC"]];
    // else if (sort_by === "2") order = [[{ model: Item, as: "items" }, "price", "DESC"]];
    let order;
    if (sort_by === "1") order = [[fn("MIN", col("items.price")), "ASC"]];
    else if (sort_by === "2") order = [[fn("MAX", col("items.price")), "DESC"]];
    else order = [["created_at", "DESC"]];


    // 🔹 Fetch products
    const mainProduct = await MainProduct.findAll({
      attributes: {
        include: [
          [
            sequelize.literal(`(SELECT MIN(price) FROM items WHERE items.main_product_id = MainProduct.id)`),
            "min_price",
          ],
          [
            sequelize.literal(`(SELECT MAX(price) FROM items WHERE items.main_product_id = MainProduct.id)`),
            "max_price",
          ],
        ],
      },
      include: [
        { model: Wishlist, as: 'wishlists', required: false, where: { user_id: req?.user?.id || 0 } },
        {
          model: Product,
          as: "product",
          where: productWhere,
          required: true,
          include: [
            { model: ProductTranslation, as: "translations" },
            { model: FlashDealProduct, as: "flashDeal", include: { model: FlashDeal, as: "flash" } },
            { model: User, as: "user", include: [{ model: Shop, as: "shop" }] },
            { model: Review, as: "reviews" },
            { model: Brand, as: "brand" },

          ],
        },
        itemInclude
        // {
        //   model: Item,
        //   as: "items",
        //   required: true,
        //   include: [
        //     { model: ProductStock, as: "stock" },
        //     { model: StockReport, as: "stockReports" },
        //   ],
        // },
      ],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [
        sort_by === "1"
          ? [sequelize.literal("min_price ASC")]
          : sort_by === "2"
            ? [sequelize.literal("min_price DESC")]
            : ["created_at", "DESC"],
      ],
      // logging: console.log,
    });

    // if (!mainProduct.length) return res.status(404).json({ error: "Products not found" });


    // res.json(mainProduct);

    return res.status(200).json({
      success: true,
      data: { mainProduct, category },

    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get("/get-search-product", async (req, res) => {
  try {
    const { searchQuery = "" } = req.query;

    // 🔹 Base product filter
    const productWhere = { approved: 1, published: 1 };

    // 🔹 Apply search query on products
    if (searchQuery) {
      productWhere[Op.or] = [
        { name: { [Op.like]: `%${searchQuery}%` } },
        { description: { [Op.like]: `%${searchQuery}%` } }, // optional
      ];
    }

    // 🔹 Apply search query on brands (if you want to return brands matching searchQuery)
    const brandWhere = {};
    if (searchQuery) {
      brandWhere[Op.or] = [
        { name: { [Op.like]: `%${searchQuery}%` } },
      ];
    }

    const brandRecords = await Brand.findAll({
      where: brandWhere,
      attributes: ["id", "name", "slug", "logo"],
    });


    const categoryWhere = { parent_id: 0 }; // base filter

    if (searchQuery) {
      categoryWhere[Op.or] = [
        { name: { [Op.like]: `%${searchQuery}%` } },
      ];
    }

    const categoryRecords = await Category.findAll({
      where: categoryWhere,
      attributes: ["id", "name", "slug", "banner"],
    });

    // 🔹 Fetch products with items and stock
    const mainProduct = await MainProduct.findAll({
      include: [
        {
          model: Product,
          as: "product",
          where: productWhere,
          required: true,
        },
        {
          model: Item,
          as: "items",
          required: true,
          include: [{ model: ProductStock, as: "stock" }],
        },
      ],
      order: [["created_at", "DESC"]],
      limit: 50,
    });

    return res.status(200).json({
      success: true,
      data: { mainProduct, brandRecords, categoryRecords },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.post("/get-search-product-image", upload.single("file"), async (req, res) => {
  try {
    const { page = "1", per_page = "10" } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    if (!req.file) return res.status(400).send("No file uploaded.");

    const newEmbedding = await extractFeatures(req.file.path);
    fs.unlinkSync(req.file.path);

    const productWhere = { approved: 1, published: 1 };
    const mainProducts = await MainProduct.findAll({
      include: [
        {
          model: Product,
          as: "product",
          where: productWhere,
          required: true,
        },
      ],
      order: [["created_at", "DESC"]],
    });

    const products = mainProducts;

    const results = products
      .map((m) => {
        let embeddings = m?.product?.embeddings;

        if (!embeddings) {
          return { mainProduct: m?.id, similarity: 0 };
        }

        // 🔥 If LONGTEXT, convert string to array
        if (typeof embeddings === "string") {
          try {
            embeddings = JSON.parse(embeddings);
          } catch (err) {
            return { mainProduct: m?.id, similarity: 0 };
          }
        }

        if (!Array.isArray(embeddings)) {
          return { mainProduct: m?.id, similarity: 0 };
        }

        const sims = cosineSimilarity2D(newEmbedding, embeddings);
        const similarity = Math.max(...sims);

        return { mainProduct: m?.id, similarity };
      })
      .filter((r) => r.similarity >= 0.7)
      .sort((a, b) => b.similarity - a.similarity);

    // const results = products
    //   .map((m) => {
    //     if (!m?.product.embeddings || !Array.isArray(m?.product.embeddings))
    //       return { mainProduct: m?.id, similarity: 0 };
    //     const sims = cosineSimilarity2D(newEmbedding, m?.product.embeddings);
    //     const similarity = Math.max(...sims);
    //     return { mainProduct: m?.id, similarity };
    //   })
    //   .filter((r) => r.similarity >= 0.7)
    //   .sort((a, b) => b.similarity - a.similarity);




    const productIds = results.map(r => r.mainProduct);

    const searchId = uuidv4(); // unique search identifier
    await redisClient.setEx(
      `image_search:${searchId}`,
      600,
      // JSON.stringify(productIds)
      JSON.stringify(results)
    );

    // const start = (pageNumber - 1) * pageSize;
    // const paginatedIds = productIds.slice(start, start + pageSize);


    // const paginatedProducts = await MainProduct.findAll({
    //   where: { id: paginatedIds },
    //   include: [
    //     {
    //       model: Product,
    //       as: "product",
    //       // required: true,
    //       attributes: ["id", "main_product_id", "name", "brand_id", "photos", "thumbnail_img", "video_provider", "video_link", "description", "variant_product", "attributes", "choice_options", "colors", "variations", "unit", "weight", "user_id", "min_qty", "discount", "discount_type", "discount_start_date", "discount_end_date", "est_shipping_days", "slug", "category_id", "unit_price"],
    //       include: [
    //         { model: ProductTranslation, as: "translations" },
    //         { model: FlashDealProduct, as: "flashDeal", include: { model: FlashDeal, as: "flash" } },
    //         {
    //           model: User,
    //           as: "user",
    //           attributes: ["id", "name", "phone", "first_name", "last_name", "photo"],
    //           include: [{ model: Shop, as: "shop", attributes: ["id", "name", "slug", "address", "logo", "banner_full_width_1", "banners_half_width", "business_name"] }]
    //         },
    //         { model: Brand, as: "brand" },
    //         { model: Review, as: "reviews", attributes: ["id", "custom_reviewer_name", "custom_reviewer_image", "rating", "comment", "photos"] },
    //       ],
    //     },
    //     {
    //       model: Item,
    //       as: "items",
    //       attributes: ["id", "item_name", "main_product_id", "min_qty", "product_image", "productCode", "price", "skuCode"],
    //       include: [
    //         { model: ProductStock, as: "stock" },
    //       ],
    //     },
    //   ],
    // });


    res.json({
      searchId,
      total: productIds.length,
      // current_page: pageNumber,
      // per_page: pageSize,
      // total_pages: Math.ceil(productIds.length / pageSize),
      // data: paginatedProducts,
    });

    // res.json(results.slice(0, 10).map((r) => r));
  } catch (error) {
    console.error(error);
    res.status(500).send("Something went wrong!");
  }
});

router.get("/search-by-image", async (req, res) => {
  try {
    const { searchId, page = 1, per_page = 10 } = req.query;
    if (!searchId) return res.status(400).send("Missing searchId");

    const pageNumber = parseInt(page);
    const pageSize = parseInt(per_page);

    // Get product IDs from Redis
    const stored = await redisClient.get(`image_search:${searchId}`);
    if (!stored) return res.status(404).send("Search expired. Upload image again.");



    const results = JSON.parse(stored);
    const start = (pageNumber - 1) * pageSize;
    const paginatedResults = results.slice(start, start + pageSize);
    const paginatedIds = paginatedResults.map(r => r.mainProduct);



    // Fetch paginated products from DB
    const products = await MainProduct.findAll({
      where: { id: paginatedIds },
      include: [
        {
          model: Product,
          as: "product",
          // required: true,
          attributes: ["id", "main_product_id", "name", "brand_id", "photos", "thumbnail_img", "video_provider", "video_link", "description", "variant_product", "attributes", "choice_options", "colors", "variations", "unit", "weight", "user_id", "min_qty", "discount", "discount_type", "discount_start_date", "discount_end_date", "est_shipping_days", "slug", "category_id", "unit_price","rating"],
          include: [
            { model: ProductTranslation, as: "translations" },
            { model: FlashDealProduct, as: "flashDeal", include: { model: FlashDeal, as: "flash" } },
            {
              model: User,
              as: "user",
              attributes: ["id", "name", "phone", "first_name", "last_name", "photo"],
              include: [{ model: Shop, as: "shop", attributes: ["id", "name", "slug", "address", "logo", "banner_full_width_1", "banners_half_width", "business_name"] }]
            },
            { model: Brand, as: "brand" },
            { model: Review, as: "reviews", attributes: ["id", "custom_reviewer_name", "custom_reviewer_image", "rating", "comment", "photos", "created_at"] },
          ],
        },
        {
          model: Item,
          as: "items",
          attributes: ["id", "item_name", "main_product_id", "min_qty", "product_image", "productCode", "price", "skuCode"],
          include: [
            { model: ProductStock, as: "stock" },
          ],
        },
      ],
    });

    const orderedProducts = paginatedResults.map(r => {
      const prod = products.find(p => p.id === r.mainProduct);
      return { ...prod.toJSON(), similarity: r.similarity };
    });




    res.json({
      total: results.length,               // total products matching similarity
      current_page: pageNumber,
      per_page: pageSize,
      total_pages: Math.ceil(results.length / pageSize),
      data: orderedProducts,              // paginated products with similarity
    });

  } catch (error) {
    console.error(error);
    res.status(500).send("Something went wrong!");
  }
});

router.post("/get-brand-product", async (req, res) => {
  try {
    const {
      category_slug: slug,
      search,
      page = 1,
      per_page = 10,
      brands = [],
      price_range,
      sort_by,
    } = req.body;

    // 🔹 Brand REQUIRED
    if (!brands || brands.length === 0) {
      return res.status(400).json({ error: "Brand is required" });
    }

    // 🔹 Base product filter
    const productWhere = { approved: 1, published: 1 };

    // 🔹 Category slug OPTIONAL
    let category = null;
    if (slug) {
      category = await Category.findOne({ where: { slug } });

      if (category?.level === 0) productWhere.category_id = category.id;
      else if (category?.level === 1) productWhere.sub_category_id = category.id;
      else if (category?.level === 2) productWhere.child_category_id = category.id;
    }

    // 🔹 BRAND FILTER (REQUIRED)
    const brandRecords = await Brand.findAll({
      where: { slug: { [Op.in]: brands } },
      attributes: ["id"],
    });


    const brandIds = brandRecords.map((b) => b.id);

    if (brandIds.length === 0) {
      return res.status(404).json({ error: "No products found for selected brands" });
    }





    // 🔹 ITEMS include + price filtering
    let itemInclude = {
      model: Item,
      as: "items",
      required: true,
      include: [{ model: ProductStock, as: "stock" }],
    };

    if (
      price_range &&
      Array.isArray(price_range) &&
      price_range.length === 2
    ) {
      const [min, max] = price_range;
      itemInclude.where = { price: { [Op.between]: [min, max] } };
    }

    // 🔹 Pagination
    const offset = (page - 1) * per_page;
    const limit = parseInt(per_page, 10);

    // 🔹 Sorting
    let order;
    if (sort_by === "1") order = [[fn("MIN", col("items.price")), "ASC"]];
    else if (sort_by === "2") order = [[fn("MAX", col("items.price")), "DESC"]];
    else order = [["created_at", "DESC"]];

    // 🔹 Fetch products

    productWhere.brand_id = { [Op.in]: brandIds };

    //   return res.status(200).json({
    //   success: true,
    //   data: { brandIds, brandRecords, productWhere },
    // });

    const mainProduct = await MainProduct.findAll({
      attributes: {
        include: [
          [
            sequelize.literal(
              `(SELECT MIN(price) FROM items WHERE items.main_product_id = MainProduct.id)`
            ),
            "min_price",
          ],
          [
            sequelize.literal(
              `(SELECT MAX(price) FROM items WHERE items.main_product_id = MainProduct.id)`
            ),
            "max_price",
          ],
        ],
      },
      include: [
        {
          model: Product,
          as: "product",
          where: productWhere,
          required: true,
          include: [
            { model: ProductTranslation, as: "translations" },
            { model: FlashDealProduct, as: "flashDeal", include: { model: FlashDeal, as: "flash" } },
            { model: User, as: "user" },
            { model: Review, as: "reviews" },
          ],
        },
        itemInclude,
      ],
      order: [
        sort_by === "1"
          ? [sequelize.literal("min_price ASC")]
          : sort_by === "2"
            ? [sequelize.literal("min_price DESC")]
            : ["created_at", "DESC"],
      ],
      offset,
      limit,
      // logging: console.log,
    });

    return res.status(200).json({
      success: true,
      data: { mainProduct, category },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get("/fetch-logo", async (req, res) => {
  try {
    const settings = await Setting.findAll({
      where: {
        type: {
          [Op.in]: [
            'system_logo_black',
            'system_logo_white',
          ]
        }
      }
    });

    // Convert array to object
    const settingsObject = {};
    settings.forEach(setting => {
      settingsObject[setting.type] = setting.value;
    });

    res.json({
      image: settingsObject
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get("/fetch/settings/information", async (req, res) => {
  try {
    const settings = await Setting.findAll({
      where: {
        type: {
          [Op.in]: [
            'site_name',
            'site_motto',
            'site_icon',
            'warehouse_status'
          ]
        }
      }
    });

    // Convert array to object
    const settingsObject = {};
    settings.forEach(setting => {
      settingsObject[setting.type] = setting.value;
    });

    res.json(settingsObject);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get("/get-category", async (req, res) => {
  try {
    let categories = await Category.findAll({
      where: { parent_id: 0 },
      include: {
        model: Category,
        as: "sub_categories",
        include: { model: Category, as: "child_categories" },
      },
      // order: [["id", "DESC"]],
    });
    let electronics = categories.find(c => c.name === "Electronics");

    if (electronics) {
      categories = [
        electronics,
        ...categories.filter(c => c.name !== "Electronics")
      ];
    }
    // console.log(categories)
    res.json(categories);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get("/fetch-all-brand", async (req, res) => {
  try {



    const settingTypes = [
      "home_section_brands",
    ];



    const settings = await Setting.findAll({
      where: { type: settingTypes },
    });




    // Convert array of {type, value} to an object
    const result = {};
    settings.forEach((s) => {
      try {
        // Parse JSON if it is an array stored as string
        result[s.type] = JSON.parse(s.value);
      } catch {
        result[s.type] = s.value;
      }
    });


    const brands = await Brand.findAll({
      where: {
        id: {
          [Op.in]: result["home_section_brands"] ?? []
        }
      },

      order: [["id", "ASC"]],
    });


    return res.status(200).json({
      success: true,
      data: { brands },

    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }


})

router.get("/get-footer", async (req, res) => {
  try {

    const settingTypes = [
      "contact_section_title",
      "contact_section_address",
      "contact_section_email_content",
      "contact_section_email",
      "contact_section_phone_content",
      "contact_section_phone",
      "link_widget_title",
      "link_widget_three_title",
      "link_widget_two_title",
      "copyright_text",
      "google_play_link",
      "apple_store_link",
      "link_widget_label",
      "link_widget_link",
      "link_widget_2_label",
      "link_widget_2_link",
      "link_widget_3_label",
      "link_widget_3_link",
      "facebook_link",
      "twitter_link",
      "instagram_link",
      "youtube_link",
      "linkedin_link"
    ];



    const settings = await Setting.findAll({
      where: { type: settingTypes },
    });


    // Convert array of {type, value} to an object
    const result = {};
    settings.forEach((s) => {
      try {
        // Parse JSON if it is an array stored as string
        result[s.type] = JSON.parse(s.value);
      } catch {
        result[s.type] = s.value;
      }
    });


    res.json({ settings: result });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get("/fetch-meta-flash", async (req, res) => {

  try {
    const { page = "1", per_page = "10" } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);
    const productWhere = { approved: 1, published: 1 };

    const settingTypes = [
      "home_section_2_products",
      "home_section_2_title"
    ];


    const settings = await Setting.findAll({
      where: { type: settingTypes },
    });

    // Convert array of {type, value} to an object
    const result = {};
    settings.forEach((s) => {
      try {
        // Parse JSON if it is an array stored as string
        result[s.type] = JSON.parse(s.value);
      } catch {
        result[s.type] = s.value;
      }
    });

    const { count, rows } = await MainProduct.findAndCountAll({

      where: {
        id: {
          [Op.in]: result["home_section_2_products"] ?? []
        }
      },
      include: [
        {
          model: Product,
          as: "product",
          where: productWhere,
          required: true,
          include: [
            { model: ProductTranslation, as: "translations" },
            { model: FlashDealProduct, as: "flashDeal", include: { model: FlashDeal, as: "flash" } },
            { model: User, as: "user" },
            { model: Review, as: "reviews" },
          ],
        },
        {
          model: Item,
          as: "items",
          include: [
            { model: ProductStock, as: "stock" },
            { model: StockReport, as: "stockReports" },
          ]
        },
      ],

      subQuery: false,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
      distinct: true,

    });

    // res.json({ section_4_products: section_2_products, title: result["home_section_2_title"] });

    return res.json({
      success: true,
      total: count,
      page: pageNumber,
      per_page: pageSize,
      // data: rows,
      section_4_products: rows,
      title: result["home_section_2_title"]
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }

})

router.get("/fetch-meta-luxurious", async (req, res) => {

  try {
    const { page = "1", per_page = "10" } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    const productWhere = { approved: 1, published: 1 };

    const settingTypes = [
      "home_section_4_products",
      "home_section_4_title"
    ];


    const settings = await Setting.findAll({
      where: { type: settingTypes },
    });

    // Convert array of {type, value} to an object
    const result = {};
    settings.forEach((s) => {
      try {
        // Parse JSON if it is an array stored as string
        result[s.type] = JSON.parse(s.value);
      } catch {
        result[s.type] = s.value;
      }
    });

    const { count, rows } = await MainProduct.findAndCountAll({
      where: {
        id: {
          [Op.in]: result["home_section_4_products"] ?? []
        }
      },
      include: [
        {
          model: Product,
          as: "product",
          where: productWhere,
          required: true,
          include: [
            { model: ProductTranslation, as: "translations" },
            { model: FlashDealProduct, as: "flashDeal", include: { model: FlashDeal, as: "flash" } },
            { model: User, as: "user" },
            { model: Review, as: "reviews" },
          ],
        },
        {
          model: Item,
          as: "items",
          include: [
            { model: ProductStock, as: "stock" },
            { model: StockReport, as: "stockReports" },
          ]
        },
      ],
      subQuery: false,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
      distinct: true,

    });

    // res.json({ section_4_products: section_4_products, title: result["home_section_4_title"] });

    return res.json({
      success: true,
      total: count,
      page: pageNumber,
      per_page: pageSize,
      // data: rows,
      section_4_products: rows,
      title: result["home_section_4_title"]
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }

})

router.get("/fetch-home-data", async (req, res) => {
  try {
    const { page = "1", per_page = "100" } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    req.user = await checkAuth(req);
    const settingTypes = [
      "home_section_brands",
      "home_section_categories",
      "home_section_2_products",
      "home_section_4_products",
      "home_section_1_title",
      "home_section_2_title",
      "home_section_3_title",
      "home_section_4_title",
      "home_section_1_content",
      "home_section_1_image",
      "home_banners",
      "home_section_3_image",
      'system_logo_black',
      'system_logo_white',
    ];

    const settings = await Setting.findAll({
      where: { type: settingTypes },
    });

    // Convert array of {type, value} to an object
    const result = {};
    settings.forEach((s) => {
      try {
        // Parse JSON if it is an array stored as string
        result[s.type] = JSON.parse(s.value);
      } catch {
        result[s.type] = s.value;
      }
    });


    const brands = await Brand.findAll({
      where: {

        id: {

          [Op.in]: result["home_section_brands"] ?? []
        }
      },

      order: [["id", "ASC"]],
    });

    const categories = await Category.findAll({
      where: { parent_id: 0 },
      where: {

        id: {

          [Op.in]: result["home_section_categories"] ?? []
        }
      },
      include: {
        model: Category,
        as: "sub_categories",
        include: { model: Category, as: "child_categories" },
      },
    });


    const productWhere = { approved: 1, published: 1 };

    const section_2_products = await MainProduct.findAll({
      where: {
        id: {

          [Op.in]: result["home_section_2_products"] ?? []
        }
      },
      include: [
        { model: Wishlist, as: 'wishlists', required: false, where: { user_id: req?.user?.id || 0 } },
        {
          model: Product,
          as: "product",
          where: productWhere,
          required: true,
          include: [
            { model: ProductTranslation, as: "translations" },
            { model: FlashDealProduct, as: "flashDeal", include: { model: FlashDeal, as: "flash" } },
            { model: User, as: "user", include: [{ model: Shop, as: "shop" }] },
            { model: Review, as: "reviews" },
            { model: Brand, as: "brand" },
          ],
        },
        {
          model: Item,
          as: "items",
          include: [
            { model: ProductStock, as: "stock" },
            { model: StockReport, as: "stockReports" },
          ]
        },
      ],

      subQuery: false,

    });


    const section_4_products = await MainProduct.findAll({

      where: {
        id: {
          [Op.in]: result["home_section_4_products"] ?? []
        }
      },
      include: [
        { model: Wishlist, as: 'wishlists', required: false, where: { user_id: req?.user?.id || 0 } },
        {
          model: Product,
          as: "product",
          where: productWhere,
          required: true,
          include: [
            { model: ProductTranslation, as: "translations" },
            { model: FlashDealProduct, as: "flashDeal", include: { model: FlashDeal, as: "flash" } },
            { model: User, as: "user", include: [{ model: Shop, as: "shop" }] },
            { model: Review, as: "reviews" },
            { model: Brand, as: "brand" },
          ],
        },
        {
          model: Item,
          as: "items",
          include: [
            { model: ProductStock, as: "stock" },
            { model: StockReport, as: "stockReports" },
          ]
        },
      ],

      subQuery: false,

    });


    const excludeIds = [
      ...(result["home_section_4_products"] ?? []),
      ...(result["home_section_2_products"] ?? []),
    ];
    const uniqueExcludeIds = [...new Set(excludeIds)];



    const { count, rows } = await MainProduct.findAndCountAll({
      where: {
        id: {
          [Op.notIn]: uniqueExcludeIds
        }
      },
      include: [
        { model: Wishlist, as: 'wishlists', required: false, where: { user_id: req?.user?.id || 0 } },
        {
          model: Product,
          as: "product",
          where: productWhere,
          required: true,
          include: [
            { model: ProductTranslation, as: "translations" },
            { model: FlashDealProduct, as: "flashDeal", include: { model: FlashDeal, as: "flash" } },
            { model: User, as: "user", include: [{ model: Shop, as: "shop" }] },
            { model: Review, as: "reviews" },
            { model: Brand, as: "brand" },
          ],
        },
        {
          model: Item,
          as: "items",
          include: [
            { model: ProductStock, as: "stock" },
          ]
        },
      ],
      // limit: 15,
      // subQuery: false,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
      distinct: true,
    });


    res.json({ settings: result, section_2_products: section_2_products, section_4_products: section_4_products, brands: brands, categories: categories, common_products: rows, common_products_total: count, page: pageNumber, per_page: pageSize, });


  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/fetch-flash-sale', async (req, res) => {
  try {
    const { page = "1", per_page = "10" } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const productWhere = { approved: 1, published: 1 };


    const flashDeals = await FlashDeal.findAll({
      where: {
        start_date: { [Op.lte]: endOfToday },
        end_date: { [Op.gte]: startOfToday },
      },
      attributes: ["id"],
    });

    if (!flashDeals.length) {
      return res.json({
        success: true,
        total: 0,
        page: pageNumber,
        per_page: pageSize,
        data: [],
      });
    }

    const flashDealIds = flashDeals.map(fd => fd.id);
    const { count, rows } = await MainProduct.findAndCountAll({
      include: [
        {
          model: Product,
          as: "product",
          where: productWhere,
          required: true,
          attributes: ["id", "main_product_id", "name", "brand_id", "photos", "thumbnail_img", "video_provider", "video_link", "description", "variant_product", "attributes", "choice_options", "colors", "variations", "unit", "weight", "user_id", "min_qty", "discount", "discount_type", "discount_start_date", "discount_end_date", "est_shipping_days", "slug", "category_id", "unit_price","rating"],
          include: [
            {
              model: User,
              as: "user",
              attributes: ["id", "name", "phone", "first_name", "last_name", "photo"],
              include: [{ model: Shop, as: "shop", attributes: ["id", "name", "slug", "address", "logo", "banner_full_width_1", "banners_half_width", "business_name"] }]
            },
            { model: Brand, as: "brand" },
            { model: Review, as: "reviews", attributes: ["id", "custom_reviewer_name", "custom_reviewer_image", "rating", "comment", "photos", "created_at"] },
            {
              model: FlashDealProduct,
              as: "flashDeal",
              required: true,
              where: {
                flash_deal_id: { [Op.in]: flashDealIds },
              },
              include: {
                model: FlashDeal,
                as: "flash",
              },
            },
          ],
        },
        {
          model: Item,
          as: "items",
          attributes: ["id", "item_name", "main_product_id", "min_qty", "product_image", "productCode", "price", "skuCode"],
          include: [
            { model: ProductStock, as: "stock" },
          ],
        },
      ],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
      distinct: true,
    });

    return res.json({
      success: true,
      total: count,
      page: pageNumber,
      per_page: pageSize,
      data: rows,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

router.get('/fetch-featured-collection', async (req, res) => {
  try {
    const { page = "1", per_page = "10" } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const productWhere = { approved: 1, published: 1, featured: 1 };

    const { count, rows } = await MainProduct.findAndCountAll({
      include: [
        {
          model: Product,
          as: "product",
          where: productWhere,
          required: true,
          attributes: ["id", "main_product_id", "name", "brand_id", "photos", "thumbnail_img", "video_provider", "video_link", "description", "variant_product", "attributes", "choice_options", "colors", "variations", "unit", "weight", "user_id", "min_qty", "discount", "discount_type", "discount_start_date", "discount_end_date", "est_shipping_days", "slug", "category_id", "unit_price","rating"],
          include: [
            {
              model: User,
              as: "user",
              attributes: ["id", "name", "phone", "first_name", "last_name", "photo"],
              include: [{ model: Shop, as: "shop", attributes: ["id", "name", "slug", "address", "logo", "banner_full_width_1", "banners_half_width", "business_name"] }]
            },
            { model: Brand, as: "brand" },
            { model: Review, as: "reviews", attributes: ["id", "custom_reviewer_name", "custom_reviewer_image", "rating", "comment", "photos", "created_at"] },
            {
              model: FlashDealProduct,
              as: "flashDeal",
              include: {
                model: FlashDeal,
                as: "flash",
              },
            },
          ],
        },
        {
          model: Item,
          as: "items",
          attributes: ["id", "item_name", "main_product_id", "min_qty", "product_image", "productCode", "price", "skuCode"],
          include: [
            { model: ProductStock, as: "stock" },
          ],
        },
      ],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
      distinct: true,
    });

    return res.json({
      success: true,
      total: count,
      page: pageNumber,
      per_page: pageSize,
      data: rows,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

router.get("/get-shop-by-slug/:slug", async (req, res) => {
  try {
    const { slug } = req.params;
    if (!slug) {
      return res.status(400).json({ error: "Slug is required" });
    }

    const shop = await Shop.findOne({
      where: { slug },

    });

    if (!shop) {
      return res.status(404).json({ error: "Shop not found" });
    }


    const productWhere = { user_id: shop.user_id };


    const products = await MainProduct.findAll({
      include: [
        {
          model: Product,
          as: "product",
          where: productWhere,
          required: true,
          include: [
            {
              model: ProductTranslation,
              as: "translations",
            },
          ],
        },
        {
          model: Item,
          as: "items",
        },
      ],
      limit: 5,
      subQuery: false,
      // logging: console.log, // optional, for debugging
    });


    return res.status(200).json({
      success: true,
      data: {
        shop,
        products,
      },
    });
  } catch (error) {
    console.error("Error fetching shop by slug:", error);
    return res.status(500).json({
      error: "Internal Server Error",
      details: error.message,
    });
  }
});

router.get("/fetch-random-product", async (req, res) => {
  try {
    const productWhere = { approved: 1, published: 1 };

    const mainProductIds = await MainProduct.findAll({
      include: [
        {
          model: Product,
          as: "product",
          where: productWhere,
          required: true,
        },
      ],
      attributes: ["id"],
      order: fn("RAND"),
      limit: 4,
      raw: true,
    });

    if (!mainProductIds.length) {
      return res.status(200).json({
        success: true,
        data: { random_products: [] },
      });
    }

    const random_products = await MainProduct.findAll({
      where: {
        id: {
          [Op.in]: mainProductIds.map((p) => p.id),
        },
      },
      include: [
        {
          model: Product,
          as: "product",
          include: [
            { model: ProductTranslation, as: "translations" },
            {
              model: FlashDealProduct,
              as: "flashDeal",
              include: { model: FlashDeal, as: "flash" },
            },
            { model: User, as: "user" },
            { model: Review, as: "reviews" },
          ],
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
      subQuery: false,
    });

    return res.status(200).json({
      success: true,
      data: { random_products },
    });
  } catch (error) {
    console.error("Error fetching random product:", error);
    return res.status(500).json({
      error: "Internal Server Error",
      details: error.message,
    });
  }
});

router.get("/get-product-by-slug/:slug", async (req, res) => {
  try {

    const { slug } = req.params;
    if (!slug) return res.status(400).json({ error: "slug is required" });

    const approved = 1;
    const published = 1;

    let productWhere = { approved, slug, published };

    const mainProduct = await MainProduct.findOne({
      include: [
        {
          model: Product,
          as: "product",
          where: productWhere,
          required: true,
          attributes: ["id", "main_product_id", "name", "brand_id", "photos", "thumbnail_img", "video_provider", "video_link", "description", "variant_product", "attributes", "choice_options", "colors", "variations", "unit", "weight", "user_id", "min_qty", "discount", "discount_type", "discount_start_date", "discount_end_date", "est_shipping_days", "slug", "category_id", "unit_price","rating"],
          include: [
            { model: ProductTranslation, as: "translations" },
            { model: FlashDealProduct, as: "flashDeal", include: { model: FlashDeal, as: "flash" } },
            {
              model: User,
              as: "user",
              attributes: ["id", "name", "phone", "first_name", "last_name", "photo"],
              include: [{ model: Shop, as: "shop", attributes: ["id", "name", "slug", "address", "logo", "banner_full_width_1", "banners_half_width", "business_name"] }]
            },
            { model: Brand, as: "brand" },
            { model: Review, as: "reviews", attributes: ["id", "custom_reviewer_name", "custom_reviewer_image", "rating", "comment", "photos", "created_at"] },
          ],
        },
        {
          model: Item,
          as: "items",
          attributes: ["id", "item_name", "main_product_id", "min_qty", "product_image", "productCode", "price", "skuCode"],
          include: [
            { model: ProductStock, as: "stock" },
          ],
        },
      ],
      // logging: console.log,
    });

    if (!mainProduct) {
      return res.status(404).json({ error: "Product not found" });
    }

    let categoryProductWhere = { approved };
    if (mainProduct.product?.category_id) {
      categoryProductWhere.category_id = mainProduct.product.category_id;
    }
    categoryProductWhere.slug = { [Op.ne]: mainProduct.product.slug };

    const CategoryProduct = await MainProduct.findAll({
      include: [
        {
          model: Product,
          as: "product",
          attributes: ["id", "main_product_id", "name", "brand_id", "photos", "thumbnail_img", "video_provider", "video_link", "description", "variant_product", "attributes", "choice_options", "colors", "variations", "unit", "weight", "user_id", "min_qty", "discount", "discount_type", "discount_start_date", "discount_end_date", "est_shipping_days", "slug", "category_id", "unit_price","rating"],
          where: categoryProductWhere,
          required: true,
          include: [{ model: ProductTranslation, as: "translations" },
          { model: Review, as: "reviews", attributes: ["id", "custom_reviewer_name", "custom_reviewer_image", "rating", "comment", "photos", "created_at"] },
          { model: FlashDealProduct, as: "flashDeal", include: { model: FlashDeal, as: "flash" } },
          ],
        },
        {
          model: Item,
          as: "items",
          attributes: ["id", "item_name", "main_product_id", "min_qty", "product_image", "productCode", "price", "skuCode"],
          include: [
            { model: ProductStock, as: "stock" },

          ],
        }
      ],
      limit: 100,
      subQuery: false,
      // logging: console.log,
    });

    const colors = await Color.findAll({
      attributes: ["name", "code"],
      order: [["id", "ASC"]],
    });

    res.json({ data: mainProduct, category_product: CategoryProduct, Colors: colors });

  } catch (err) {
    console.error("Error fetching product by slug:", err);
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

router.get("/get-product/by-category", async (req, res) => {
  try {
    const categoryId = req.query["category-id"];

    if (!categoryId) {
      return res.status(400).json({ error: "category-id is required" });
    }

    const approved = 1;
    const published = 1;
    let productWhere = { approved, published };


    if (categoryId) productWhere.category_id = categoryId;

    const mainProducts = await MainProduct.findAll({
      include: [
        {
          model: Product,
          as: "product",
          where: productWhere,
          required: true,
          include: [
            { model: ProductTranslation, as: "translations" },
            {
              model: User,
              as: "user",
              include: [{ model: Shop, as: "shop" }],
            },
            { model: Review, as: "reviews" },
          ],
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
      limit: 10,
      subQuery: false,
      order: [
        [
          sequelize.literal(
            "CASE WHEN `product`.`added_by` = 'admin' THEN 0 ELSE 1 END"
          ),
          "ASC",
        ],

        ["id", "DESC"],
      ],
      // logging: console.log,
    });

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

    res.json({ data: mainProducts, total });
  } catch (err) {
    console.error("Error fetching products by category:", err);
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

router.get("/get-product/:status", async (req, res) => {
  try {
    const { status } = req.params;
    const approved = 1;
    const published = 1;

    let productWhere = { approved, published };

    if (status === "featured") productWhere.featured = 1;
    else if (status === "todays_deal") productWhere.todays_deal = 1;

    const mainProducts = await MainProduct.findAll({
      include: [
        {
          model: Product,
          as: "product",
          where: productWhere,
          required: true,
          include: [
            { model: ProductTranslation, as: "translations" },
            { model: User, as: "user" },
            { model: Review, as: "reviews" },
          ],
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
      limit: 5,
      subQuery: false,
      order: [
        [
          sequelize.literal(
            "CASE WHEN `product`.`added_by` = 'admin' THEN 0 ELSE 1 END"
          ),
          "ASC",
        ],

        ["id", "DESC"],
      ],
      // logging: console.log, // 👀 See the actual SQL generated
    });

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

    res.json({ data: mainProducts, total });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get("/get-brand", async (req, res) => {
  try {

    const brands = await Brand.findAll({
      order: [["id", "ASC"]],
    });

    res.json({
      data: brands,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/forgot-password-request", async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  try {
    const checkEmail = await User.findOne({ where: { email } });

    if (!checkEmail) {
      return res.status(404).json({ error: "Email Id not found." });
    }

    const otp = Math.floor(100000 + Math.random() * 900000);

    // Add await here to resolve the promise
    const customerVerificationEmail = await EmailTemplate.findOne({
      where: {
        receiver: "all",
        identifier: "password_reset_email_to_all"
      }
    });

    // Check if template exists
    if (!customerVerificationEmail) {
      return res.status(500).json({
        error: "Email template not found",
        message: "Password reset email template is missing"
      });
    }

    // Check if required properties exist
    if (!customerVerificationEmail.default_text || !customerVerificationEmail.subject) {
      return res.status(500).json({
        error: "Email template incomplete",
        message: "Email template missing default_text or subject"
      });
    }

    const storeName = "MetaMart"; // Define store name variable

    const htmlContent = customerVerificationEmail.default_text
      .replace("[[user_email]]", email)
      .replace("[[code]]", otp)
      .replace(/\[\[store_name\]\]/g, storeName); // Replace all occurrences

    const subject = customerVerificationEmail.subject
      .replace(/\[\[store_name\]\]/g, storeName); // Replace all occurrences

    console.log("Generated HTML:", htmlContent);
    console.log("Subject:", subject);

    const sentStatus = await sendEmail(email, subject, htmlContent);

    if (sentStatus) {
      // Also save OTP to database for verification
      const otpExpiry = new Date();
      otpExpiry.setMinutes(otpExpiry.getMinutes() + 10); // OTP valid for 10 minutes

      await User.update(
        {
          api_token: otp,
          email_verified_at: otpExpiry
        },
        { where: { email } }
      );

      return res.json({
        success: true,
        message: "OTP sent successfully",
        // Don't send OTP in production - just for debugging
        otp: process.env.NODE_ENV === 'development' ? otp : undefined,
      });
    } else {
      return res.status(500).json({
        error: "Failed to send email",
        message: "Email service error"
      });
    }
  } catch (error) {
    console.error("Forgot password error:", error);
    return res.status(500).json({
      error: "Internal server error",
      message: error.message
    });
  }
});

router.post("/verify-otp", async (req, res) => {
  const { email, otp } = req.body;
  console.log(email, otp);


  if (!email || !otp) {
    return res.status(400).json({ error: "Email and OTP are required" });
  }

  try {
    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check if OTP matches and is not expired
    const currentTime = new Date();

    if (parseInt(user.api_token) !== parseInt(otp)) {
      return res.status(400).json({ error: "Invalid OTP" });
    }

    // if (!user.reset_password_otp_expiry || user.reset_password_otp_expiry < currentTime) {
    //   return res.status(400).json({ error: "OTP has expired" });
    // }

    // Generate a token for password reset
    // const resetToken = jwt.sign(
    //   { userId: user.id, email: user.email },
    //   process.env.JWT_SECRET,
    //   { expiresIn: '15m' }
    // );

    // Clear OTP after successful verification
    await User.update(
      {
        api_token: null,
        email_verified_at: null
      },
      { where: { email } }
    );

    return res.json({
      success: true,
      message: "OTP verified successfully",
    });
  } catch (error) {
    console.error("OTP verification error:", error);
    return res.status(500).json({
      error: "Internal server error",
      message: error.message
    });
  }
});

router.post("/check-qty", upload.none(), async (req, res) => {
  try {
    const { qty, variant_id } = req.body;



    if (!variant_id || !qty) {
      return res.status(400).json({ error: "Variant ID and quantity are required." });
    }

    const item = await Item.findOne({
      where: { id: variant_id },
      include: { model: ProductStock, as: "stock" },
    });

    if (!item) {
      return res.status(404).json({ error: "Item not found." });
    }

    res.json({
      data: item,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.post("/reset-password", async (req, res) => {
  const { email, token, password, password_confirmation } = req.body;

  // Validate input
  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  if (!password || !password_confirmation) {
    return res.status(400).json({ error: "Password and confirmation are required" });
  }

  if (password !== password_confirmation) {
    return res.status(400).json({ error: "Passwords do not match" });
  }

  // if (password.length < 8) {
  //   return res.status(400).json({ error: "Password must be at least 8 characters" });
  // }

  try {
    // Find user by email
    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // If token is provided, verify it
    // if (token) {
    //   try {
    //     const decoded = jwt.verify(token, process.env.JWT_SECRET);
    //     if (decoded.email !== email) {
    //       return res.status(401).json({ error: "Invalid token for this user" });
    //     }
    //   } catch (err) {
    //     return res.status(401).json({ error: "Invalid or expired token" });
    //   }
    // } else {
    //   // If no token, check if OTP was recently verified
    //   // You might want to add additional security checks here
    //   const otpExpiryTime = new Date(user.reset_password_otp_expiry);
    //   const currentTime = new Date();
    //   const timeDifference = (currentTime - otpExpiryTime) / (1000 * 60); // Difference in minutes

    //   if (!user.reset_password_otp_expiry || timeDifference > 15) {
    //     return res.status(401).json({ error: "Reset session expired. Please request a new OTP." });
    //   }
    // }

    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Update user's password
    await User.update(
      {
        password: hashedPassword,
        reset_password_otp: null,
        reset_password_otp_expiry: null,
        updated_at: new Date()
      },
      { where: { email } }
    );

    // Invalidate all existing sessions (optional)
    // await UserSession.update(
    //   { is_active: false },
    //   { where: { user_id: user.id } }
    // );

    return res.json({
      success: true,
      message: "Password reset successfully. You can now login with your new password."
    });

  } catch (error) {
    console.error("Reset password error:", error);
    return res.status(500).json({
      error: "Internal server error",
      message: error.message
    });
  }
});

router.post("/get-shipping-charge", upload.none(), async (req, res) => {
  try {
    const { division_id, district_id } = req.body;
    const safeInt = (val) => (val === "" || val === undefined ? null : val);
    if (!safeInt(division_id) || !safeInt(district_id)) {
      res.status(401).json({ message: "Division and District are required" });
    }
    const data = await Area.findOne({
      where: { division_id: division_id },
      include: { model: AreaValue, as: "area_values", where: { district_id: district_id } }
    });

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/get-shipping-charge-state-base", upload.none(), async (req, res) => {
  try {

    const { country_id, state_id } = req.body;
    const safeInt = (val) => (val === "" || val === undefined ? null : val);
    if (!safeInt(country_id) || !safeInt(state_id)) {
      res.status(401).json({ message: "Country and State are required" });
    }
    const data = await Area.findOne({
      where: { country_id: country_id },
      include: { model: AreaValue, as: "area_values", where: { state_id: state_id } }
    });

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/get-page-info/:slug", async (req, res) => {
  try {
    const { slug } = req.params;

    // Process slug
    const typeSlug = `${slug}_page`; // slug + "_page"
    const dbSlug = typeSlug.replace(/-/g, "_"); // replace "-" with "_"
    console.log(dbSlug)
    const page = await Page.findOne({ where: { type: dbSlug } });

    if (!page) {
      return res.status(404).json({ message: "Page not found" });
    }

    res.json(page);
  } catch (error) {
    console.error("Error fetching page:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/code/:code", async (req, res) => {
  const t = await sequelize.transaction(); // only if you really need a transaction
  try {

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
            {
              model: Product, as: "product",

              include: [
                { model: Brand, as: "brand" }
              ]
            }
          ]
        },
        { model: User, as: "customer" }
      ],
    };

    // Fetch the order
    const order = await Order.findOne(orderQuery);

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }




    // Check if this seller is part of the order details
    const sellerOrder = await Order.findOne({
      where: { code: req.params.code },
      include: [
        {
          model: OrderDetail,
          as: "order_details",
          // where: { seller_id: user.id },
          include: [
            { model: User, as: "seller", include: { model: Shop, as: "shop" }, },
            { model: Product, as: "product" }
          ]
        },
      ],
    });

    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  } finally {
    await t.commit(); // only commit if you started a transaction
  }
});

router.post('/subscribe', upload.none(), async (req, res) => {
  const { email } = req.body;

  if (!email) return res.status(400).json({ error: "Email is required" });

  try {
    const [results] = await sequelize.query(
      "SELECT * FROM subscribers WHERE email = :email",
      { replacements: { email }, type: sequelize.QueryTypes.SELECT }
    );

    if (results) {
      return res.json({ message: "Email already subscribed!" });
    }
    // Insert if not exists
    await sequelize.query(
      "INSERT INTO subscribers (email) VALUES (:email)",
      { replacements: { email }, type: sequelize.QueryTypes.INSERT }
    );

    return res.json({ message: "Subscribed successfully!" });
  } catch (err) {
    res.status(500).json({ error: "Failed to subscribe" });
  }
});

router.post('/vendor/:slug', async (req, res) => {
  const { slug } = req.params;
  req.user = await checkAuth(req);


  try {
    const user = await User.findOne({
      where: { status: "active" },

      include: [
        {
          model: Shop,
          as: "shop",
          where: { slug },
        },
      ],

      attributes: ["id", "name"]
    });
    if (!user) {
      return res.status(404).json({ error: "Vendor not found" });
    }
    const totalProducts = await MainProduct.count({
      include: [
        {
          model: Product,
          as: "product",
          where: { user_id: user.id },
          required: true,
        },
      ],
    });
    const { page = "1", per_page = "10" } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);


    const products = await MainProduct.findAll({
      include: [
        { model: Wishlist, as: 'wishlists', required: false, where: { user_id: req?.user?.id || 0 } },
        {
          model: Product,
          as: "product",
          where: { user_id: user.id },
          required: true,
          include: [
            { model: ProductTranslation, as: "translations" },
            { model: FlashDealProduct, as: "flashDeal", include: { model: FlashDeal, as: "flash" } },
            { model: User, as: "user", include: [{ model: Shop, as: "shop" }] },
            { model: Review, as: "reviews" },
          ],
        },
        {
          model: Item,
          as: "items",
          include: [
            { model: ProductStock, as: "stock" },
            { model: StockReport, as: "stockReports" },
          ]
        },
      ],

      subQuery: false,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],

    });
    // console.log(products);




    return res.json({ user, products, totalProducts });

  } catch (err) {
    console.error("Error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/mobile-dashboard", async (req, res) => {
  try {

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    let categories = await Category.findAll({
      where: { parent_id: 0 },
      include: {
        model: Category,
        as: "sub_categories",
        include: { model: Category, as: "child_categories" },
      },
    });
    let electronics = categories.find(c => c.name === "Electronics");
    if (electronics) {
      categories = [
        electronics,
        ...categories.filter(c => c.name !== "Electronics")
      ];
    }

    let flashDeals = await FlashDeal.findAll({
      where: {
        start_date: {
          [Op.lte]: endOfToday,   // started before today ends
        },
        end_date: {
          [Op.gte]: startOfToday, // ends after today starts
        },
      },
    });


    res.json({ categories, flashDeals });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get("/mobile-dashboard/recommended-product", async (req, res) => {
  req.user = await checkAuth(req);
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const products = await MainProduct.findAll({
      include: [
        { model: Wishlist, as: 'wishlists', required: false, where: { user_id: req?.user?.id || 0 } },
        {
          model: Product,
          as: "product",
          where: { approved: 1, published: 1 },
          required: true,
          include: [{ model: ProductTranslation, as: "translations" },
          { model: Review, as: "reviews" },
          { model: Brand, as: "brand" },
          { model: User, as: "user", include: [{ model: Shop, as: "shop" }] },
          { model: FlashDealProduct, as: "flashDeal", include: { model: FlashDeal, as: "flash" } },
          ],
        },
        {
          model: Item,
          as: "items",
          include: [
            { model: ProductStock, as: "stock" },
            { model: StockReport, as: "stockReports" },
          ],
        }
      ],
      offset: (page - 1) * limit,
      limit: limit,
      order: [["created_at", "DESC"]],
    });

    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get("/mobile-dashboard/get-product/flash-deals/:slug", async (req, res) => {
  req.user = await checkAuth(req);
  try {
    const { slug } = req.params;
    const approved = 1;
    const published = 1;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    let productWhere = { approved, published };
    if (!slug) {
      return res.status(400).json({ message: "Flash deal slug is required." });
    }

    /* 🔥 1. Get ACTIVE flash deal */
    // const today = new Date();

    const flashDeal = await FlashDeal.findOne({
      where: {
        id: slug,
        // start_date: { [Op.lte]: today },
        // end_date: { [Op.gte]: today },
        status: 1, // optional
      },
      // attributes: ["id", "title", "slug", "start_date", "end_date"],
    });

    if (!flashDeal) {
      return res.status(404).json({ message: "Flash deal not found or expired." });
    }

    const products = await MainProduct.findAll({
      include: [
        { model: Wishlist, as: 'wishlists', required: false, where: { user_id: req?.user?.id || 0 } },
        {
          model: Product,
          as: "product",
          where: productWhere,
          required: true,
          include: [

            { model: ProductTranslation, as: "translations" },
            { model: Review, as: "reviews" },
            { model: Brand, as: "brand" },
            { model: User, as: "user", include: [{ model: Shop, as: "shop" }] },
            { model: FlashDealProduct, as: "flashDeal", required: true, where: { flash_deal_id: flashDeal?.id }, include: { model: FlashDeal, as: "flash" } },
          ],
        },
        {
          model: Item,
          as: "items",
          include: [
            { model: ProductStock, as: "stock" },
            { model: StockReport, as: "stockReports" },
          ],
        }
      ],
      offset: (page - 1) * limit,
      limit: limit,
      order: [["created_at", "DESC"]],
    });

    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
