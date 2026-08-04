import express from "express";
import multer from "multer";
import path from "path";
import crypto from "crypto";
import { Op } from "sequelize";
import models from "../models/index.js";
import { sequelize } from "../config/db.js";
import Product from "../models/product.js";
import ProductStock from "../models/product_stock.js";
import StockReport from "../models/stock_report.js";
import MainProduct from "../models/main_product.js";
import Item from "../models/item.js";
import ProductTranslation from "../models/product_translation.js";
import fs from "fs";
const { User, FlashDealProduct, Category, Review, SellerPackagePayment } = models;
import { extractFeatures, cosineSimilarity2D } from "../utils/featureExtractor.js";

const router = express.Router();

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

function generateBadgeNo() {
  const now = new Date();

  const pad = (n) => n.toString().padStart(2, "0");

  const year = now.getFullYear();
  const month = pad(now.getMonth() + 1); // 0-based month
  const day = pad(now.getDate());
  const hours = pad(now.getHours());
  const minutes = pad(now.getMinutes());
  const seconds = pad(now.getSeconds());

  const randomNumber = Math.floor(Math.random() * 90) + 10; // random 10-99

  return `${year}${month}${day}${hours}${minutes}${seconds}${randomNumber}`;
}

async function generateUniqueSlug(name) {
  let slug = name.toLowerCase().replace(/\s+/g, "-");
  let existing = await Product.findOne({ where: { slug } });

  while (existing) {
    const randomStr = crypto.randomBytes(3).toString("hex");
    slug = `${name.toLowerCase().replace(/\s+/g, "-")}-${randomStr}`;
    existing = await Product.findOne({ where: { slug } });
  }

  return slug;
}

async function handler(req, res) {
  try {
    const { id } = req.user;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: "User not found" });

    const { search, page = "1", per_page = "10" } = req.query;
    const { status } = req.params;

    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    // Build filter for Product table
    let productWhere = { user_id: id };

    if (status) {
      const allowed = ["active", "inactive"];
      if (!allowed.includes(status)) {
        return res.status(400).json({ error: "Not Found." });
      }
      productWhere.approved = status === "active" ? 1 : 0;
    }

    if (search && search.trim() !== "") {
      productWhere.name = { [Op.like]: `%${search}%` };
    }

    const mainProducts = await MainProduct.findAll({
      include: [
        {
          model: Product,
          as: "product",
          where: productWhere, // <-- filter applied here
          include: [
            { model: ProductTranslation, as: "translations" },
            { model: User, as: "user" },
          ],
          required: true, // <-- important: ensures only MainProducts with matching Products are returned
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
}

router.get("/seller", handler);
router.get("/seller/:status", handler);

router.get("/get-seller-product/:status", async (req, res) => {
  try {
    const { search, page = "1", per_page = "10" } = req.query;
    const { status } = req.params;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    let approved = null;
    if (status === "active") approved = 1;
    else if (status === "inactive" || status === "pending") approved = 0;

    // Filter for Product table
    let productWhere = { added_by: "seller" };
    if (approved !== null) productWhere.approved = approved;
    if (search && search.trim() !== "") {
      productWhere.name = { [Op.like]: `%${search}%` };
    }

    const mainProducts = await MainProduct.findAll({
      include: [
        {
          model: Product,
          as: "product",
          where: productWhere,
          required: true, // ensures only MainProducts with matching Product are returned
          include: [
            { model: ProductTranslation, as: "translations" },
            { model: User, as: "user" },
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
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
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
    res.status(500).json({ error: err.message });
  }
});

router.get("/get-admin-product", async (req, res) => {
  try {
    const { id } = req.user;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: "User not found" });

    if (user.user_type !== "admin" && user.user_type !== "employee") {
      return res.status(403).json({ error: "Forbidden: Admins only" });
    }

    const { search, page = "1", per_page = "10" } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    // Filter for Product table
    let productWhere = { added_by: "admin" };
    if (search && search.trim() !== "") {
      productWhere.name = { [Op.like]: `%${search}%` };
    }

    const mainProducts = await MainProduct.findAll({
      include: [
        {
          model: Product,
          as: "product",
          where: productWhere,
          required: true, // only MainProducts with matching admin Products
          include: [
            { model: ProductTranslation, as: "translations" },
            { model: User, as: "user" },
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
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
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
    res.status(500).json({ error: err.message });
  }
});


router.post("/change-product-status", async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id, status } = req.body;
    let mainProductId = id;

    if (!id || !status) {
      return res.status(400).json({ error: "id and status are required" });
    }

    const allowed = ["featured", "todays_deal", "published", "approved"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: "Invalid status field" });
    }

    const product = await Product.findOne({
      where: { main_product_id: mainProductId },
      transaction: t,
    });

    if (!product) return res.status(404).json({ error: "Product not found" });

    if (status === "approved") {
      const user = await User.findByPk(req.user.id);
      if (!user || (user.user_type !== "admin" && user.user_type !== "employee")) {
        await t.rollback();
        return res.status(403).json({ error: "Forbidden: Admins only can change approval" });
      }
    }

    product[status] = product[status] === 1 ? 0 : 1;
    await product.save({ transaction: t });
    // If published, update items table
    if (status === "published") {
      await Item.update(
        { status: product.published === 1 ? "active" : "inactive" },
        { where: { main_product_id: mainProductId }, transaction: t }
      );
    }
    await t.commit();
    res.json({ message: `${status} updated`, [status]: product[status] });
  } catch (err) {
    await t.rollback();
    res.status(500).json({ error: err.message });
  }
});

router.get("/", handler);

router.post("/", upload.any(), async (req, res) => {
  // return res.status(400).json(req.body)
  const t = await sequelize.transaction();
  try {
    const { id } = req.user;
    const user = await User.findByPk(id);
    if (!user) {
      await t.rollback();
      return res.status(404).json({ error: "User not found" });
    }


    if (user.user_type === "seller") {
      const sellerPackage = await SellerPackagePayment.findOne({
        where: { user_id: user.id },
      });

      // No package found
      if (!sellerPackage) {
        await t.rollback();
        return res.status(400).json({ message: "Please purchase seller package." });
      }

      // Package expired
      if (new Date(sellerPackage.duration) < new Date()) {
        await t.rollback();
        return res.status(400).json({ message: "Your seller package has expired." });
      }

      // Check product limit
      const productCount = await Product.count({
        where: { user_id: user.id },
      });

      if (productCount >= sellerPackage.product_upload_limit) {
        await t.rollback();
        return res.status(400).json({
          message: "Upload limit reached. Please upgrade your package.",
        });
      }
    }

    let member_id = user.member_id;
    let company_id = 2;


    const {
      name,
      code,
      category_id,
      sub_category_id,
      child_category_id,
      brand_id,
      video_provider,
      video_link,
      description,
      customer_price,
      todays_deal,
      stock_visibility_state,
      cash_on_delivery,
      featured,
      current_stock,
      low_stock_quantity,
      discount_type,
      discount,
      regular_discount_type,
      flash_deal_price,
      flash_deal_id,
      discount_date_range,
      refundable,
      warranty,
      sku,
      barcode,
      admin_price,
      min_qty,
      shipping_type,
      flat_shipping_cost,
      shipping_days,
      unit,
      published,
      warehouse_stocks
    } = req.body;

    // ✅ Check duplicates before inserting
    const duplicate = await Product.findOne({
      where: { code },
    });

    if (duplicate) {
      await t.rollback();
      return res
        .status(400)
        .json({ error: "Duplicate product found (code already exists)" });
    }

    const added_by = user.user_type == "admin" || user.user_type == "employee" ? "admin" : user.user_type;
    const user_id = user.user_type == "admin" || user.user_type == "employee" ? 9 : id;
    const created_user_id = id;
    const approved = user.user_type == "admin" || user.user_type == "employee" ? 1 : 0;
    const final_discount_type =
      regular_discount_type === "flat" || !regular_discount_type ? "amount" : regular_discount_type;
    let discount_start_date = null;
    let discount_end_date = null;
    let discountRange = discount_date_range;

    if (typeof discount_date_range === "string") {
      discountRange = JSON.parse(discount_date_range);
      discount_start_date = Math.floor(
        new Date(discountRange.from).getTime() / 1000
      );
      discount_end_date = Math.floor(
        new Date(discountRange.to).getTime() / 1000
      );
    }
    const slug = await generateUniqueSlug(name);
    const uploadedImages = req.files || [];
    const productImages = uploadedImages.filter((f) =>
      f.fieldname.startsWith("images")
    );
    let photosObj = {};
    productImages.forEach((f) => {
      const match = f.fieldname.match(/images\[(\d+)\]/);
      if (match) {
        const index = parseInt(match[1], 10);
        photosObj[index] = f.filename;
      }
    });
    const thumbnail_img = photosObj[0] || null;
    delete photosObj[0];
    const photos = photosObj;
    const variantImages = {};
    const embeddings = [];

    for (const f of uploadedImages) {
      const match = f.fieldname.match(/variants\[(\d+)\]\[image\]/);
      if (match) {
        const index = parseInt(match[1], 10);
        variantImages[index] = f.filename;
      }

      const embedding = await extractFeatures(f.path);
      embeddings.push(embedding);
    }
    let colors = [];
    let attributes = [];
    let variants = [];
    let choice_options = [];
    if (req.body.variants) {
      variants =
        typeof req.body.variants === "string"
          ? JSON.parse(req.body.variants)
          : req.body.variants;
    }

    if (variants.length > 0) {
      colors = [...new Set(variants.map((v) => v.color_id).filter((c) => c))];
      variants.forEach((v) => {
        if (v.size_id && v.size_id !== "") {
          attributes = [1];
          choice_options.push({
            attirbute_id: 1,
            attirbute_value_id: Number(v.size_id),
            values: `${v?.size_name || ""}`,
          });
        }
      });
    }

    const productData = {
      name,
      code,
      added_by,
      user_id,
      category_id: Number(category_id),
      sub_category_id: Number(sub_category_id),
      child_category_id: Number(child_category_id),
      brand_id: Number(brand_id),
      video_provider,
      video_link,
      description,
      unit_price: Number(customer_price),
      seller_price: Number(admin_price),
      todays_deal: Number(todays_deal),
      approved,
      stock_visibility_state,
      cash_on_delivery: Boolean(cash_on_delivery),
      featured: Number(featured),
      current_stock: Number(current_stock),
      low_stock_quantity: Number(low_stock_quantity),
      discount_type: final_discount_type,
      flash_deal_price: flash_deal_price,
      flash_deal_id: flash_deal_id,
      discount_start_date,
      discount,
      discount_end_date,
      refundable: Number(refundable),
      has_warranty: Boolean(warranty),
      barcode,
      slug,
      thumbnail_img,
      photos: JSON.stringify(photos),
      min_qty,
      colors: JSON.stringify(colors),
      attributes: JSON.stringify(attributes),
      shipping_type,
      shipping_cost: Number(flat_shipping_cost),
      // est_shipping_days: Number(shipping_days),
      est_shipping_days: shipping_days,
      unit,
      variant_product: variants.length > 0 ? 1 : 0,
      choice_options: JSON.stringify(choice_options),
      published,
      member_id,
      company_id,
      embeddings,
      warehouse_stocks
    };

    // Create product
    const main_product = await MainProduct.create({ name, company_id }, { transaction: t });
    productData.main_product_id = main_product.id;
    const product = await Product.create(productData, { transaction: t });
    const translation = await ProductTranslation.create(
      {
        name,
        lang: req.body?.lang || "en",
        unit,
        product_id: product.id,
        description,
      },
      { transaction: t }
    );

    let itemData = {
      item_name: name,
      category_id: Number(category_id),
      unit,
      product_image: thumbnail_img,
      status: published === 1 ? 'active' : 'inactive',
      skuCode: sku,
      productCode: code,
      price: Number(customer_price),
      alert_qty: Number(low_stock_quantity),
      main_product_id: Number(main_product.id),
      brand_id,
      member_id,
      company_id,
      created_by: Number(created_user_id),
      is_ecom: 1,
      min_qty,
      badge_no: generateBadgeNo(),
      added_by,
      barcode_price_tag: barcode,
      warehouse_stocks: warehouse_stocks,

    };

    if (variants.length > 0) {
      // let total_qty =0;
      for (let i = 0; i < variants.length; i++) {
        const v = variants[i];
        itemData.item_name = `${name}-${v.sku}`;
        itemData.skuCode = v.sku;
        itemData.price = Number(v.customer_price);
        itemData.seller_price = Number(v.admin_price);
        itemData.badge_no = generateBadgeNo();
        itemData.warehouse_stocks = JSON.stringify(v.warehouse_stocks);
        itemData.product_image = variantImages[i] || thumbnail_img;

        let item = await Item.create(itemData, { transaction: t });

        await ProductStock.create(
          {
            item_id: item.id,
            member_id,
            company_id,
            created_by: Number(created_user_id),
            stock: Number(v.qty)
          },
          { transaction: t }
        );

        await StockReport.create({
          item_id: item.id,
          product_code: code,
          product_name: `${name}-${v.sku}`,
          opening_stock: Number(v.qty),
          date: new Date(),
          company_id
        }, { transaction: t });
      }
    } else {
      let item = await Item.create(itemData, { transaction: t });

      await ProductStock.create(
        {
          item_id: item.id,
          member_id,
          company_id,
          created_by: Number(user_id),
          stock: Number(current_stock)
        },
        { transaction: t }
      );

      await StockReport.create({
        item_id: item.id,
        product_code: code,
        product_name: name,
        opening_stock: Number(current_stock),
        date: new Date(),
        company_id
      }, { transaction: t });
    }

    if (flash_deal_id) {
      await FlashDealProduct.create(
        {
          product_id: product.id,
          flash_deal_id,
          discount: Number(flash_deal_price),
          discount_type,
        },
        { transaction: t }
      );
    }

    await t.commit();
    res.status(201).json(req.body);
  } catch (error) {
    await t.rollback();
    return res.status(500).json({ error: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {

    const productId = req.params.id;
    const main_product = await MainProduct.findByPk(productId, {
      include: [
        {
          model: Item, as: "items",
          include: { model: ProductStock, as: "stock" },
        },
        {
          model: Product, as: "product",
          include: [
            { model: ProductTranslation, as: "translations" },
            { model: FlashDealProduct, as: "flashDeal" },
          ],
        },
      ],
    });

    const { id } = req.user;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: "User not found" });
    if (!main_product) return res.status(404).json({ error: "Product not found" });
    if (user.user_type !== "admin" && user.user_type !== "employee" && main_product?.product?.user_id !== user.id)
      return res
        .status(403)
        .json({ error: "Forbidden: You cannot view this product" });

    const categories = await Category.findAll({
      where: { parent_id: 0 },
      attributes: ["id", "name", "parent_id"],
    });
    const subCategories = await Category.findAll({
      where: { parent_id: main_product?.product?.category_id },
      attributes: ["id", "name", "parent_id"],
    });

    const childCategories = await Category.findAll({
      where: { parent_id: main_product?.product?.sub_category_id },
      attributes: ["id", "name", "parent_id"],
    });

    return res.json({
      main_product: main_product,
      categories: categories,
      subCategories: subCategories,
      childCategories: childCategories,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.put('/:id', upload.any(), async (req, res) => {
  // return res.status(500).json(req.body)
  const t = await sequelize.transaction();
  try {
    const { id } = req.user;
    const user = await User.findByPk(id);
    if (!user) {
      await t.rollback();
      return res.status(404).json({ error: "User not found" });
    }

    const added_by = user.user_type == "admin" || user.user_type == "employee" ? "admin" : user.user_type;
    let member_id = user?.member_id || 1;
    let company_id = 2;
    const product = await Product.findOne({
      where: { main_product_id: req.params.id }
    });
    if (!product) {
      await t.rollback();
      return res.status(404).json({ error: "Product not found" });
    }
    const productId = product?.id;
    // Permission check
    if (user.user_type !== "admin" && user.user_type !== "employee" && product.user_id !== user.id) {
      await t.rollback();
      return res.status(403).json({ error: "Forbidden: You cannot edit this product" });
    }

    let approved = product.approved;

    // Destructure request body
    const {
      name,
      code,
      category_id,
      sub_category_id,
      child_category_id,
      brand_id,
      video_provider,
      video_link,
      description,
      customer_price,
      todays_deal,
      stock_visibility_state,
      cash_on_delivery,
      featured,
      current_stock,
      low_stock_quantity,
      discount_type,
      discount,
      regular_discount_type,
      flash_deal_price,
      flash_deal_id,
      discount_date_range,
      refundable,
      warranty,
      sku,
      barcode,
      admin_price,
      min_qty,
      shipping_type,
      flat_shipping_cost,
      shipping_days,
      unit,
      variants: variantsRaw,
      published,
      warehouse_stocks
    } = req.body;

    // Check duplicate code (excluding current product)
    const existingProduct = await Product.findOne({
      where: {
        code,
        id: { [Op.ne]: productId }   // Exclude current product from check
      },
      transaction: t
    });

    if (existingProduct) {
      await t.rollback();
      return res.status(400).json({ error: "Product code already exists" });
    }

    // Handle discount dates
    const final_discount_type = regular_discount_type === "flat" || !regular_discount_type ? "amount" : regular_discount_type;
    let discount_start_date = null;
    let discount_end_date = null;
    let discountRange = discount_date_range;
    if (typeof discount_date_range === "string") {
      discountRange = JSON.parse(discount_date_range);
      discount_start_date = Math.floor(new Date(discountRange.from).getTime() / 1000);
      discount_end_date = Math.floor(new Date(discountRange.to).getTime() / 1000);
    }

    let main_photo = [];
    try {
      main_photo = JSON.parse(product.photos || "[]");
    } catch (e) {
      main_photo = [];
    }
    if (Array.isArray(req.body.deleted_images)) {
      req.body.deleted_images.forEach((filename) => {
        if (filename) {
          for (const key in main_photo) {
            if (main_photo[key] === filename) {
              delete main_photo[key];
            }
          }
        }
      });
    }

    const uploadedImages = req.files || [];
    const productImages = uploadedImages.filter(f => f.fieldname.startsWith("images"));
    productImages.forEach(f => {
      const match = f.fieldname.match(/images\[(\d+)\]/);
      if (match) {
        const index = parseInt(match[1], 10);
        main_photo[index] = f.filename; // merge into existing
      }
    });

    // return res.json(main_photo)

    // Thumbnail
    let thumbnail_img = product.thumbnail_img; // keep old one if no new
    if (main_photo[0]) {
      thumbnail_img = main_photo[0];
      delete main_photo[0]; // optional: remove from gallery if 0 is reserved as thumbnail
    }
    const photos = main_photo;
    const variantImages = {};
    uploadedImages.forEach(f => {
      const match = f.fieldname.match(/variants\[(\d+)\]\[image\]/);
      if (match) {
        const index = parseInt(match[1], 10);
        variantImages[index] = f.filename;
      }
    });

    // Handle variants
    let variants = [];
    let colors = [];
    let attributes = [];
    let choice_options = [];
    if (variantsRaw) {
      variants = typeof variantsRaw === "string" ? JSON.parse(variantsRaw) : variantsRaw;
    }

    if (variants.length > 0) {
      colors = [...new Set(variants.map(v => v.color_id).filter(c => c))];
      variants.forEach(v => {
        if (v.size_id && v.size_id !== "") {
          attributes = [1];
          choice_options.push({ attribute_id: 1, attribute_value_id: Number(v.size_id), values: `${v?.size_name || ''}` })
        }
      });
    }
    const lang = req.body?.lang || "en";

    // Prepare updated data
    const productData = {
      code,
      category_id: Number(category_id),
      sub_category_id: Number(sub_category_id),
      child_category_id: Number(child_category_id),
      brand_id: Number(brand_id),
      video_provider,
      video_link,
      unit_price: Number(customer_price),
      seller_price: Number(admin_price),
      todays_deal: Number(todays_deal),
      stock_visibility_state,
      cash_on_delivery: Boolean(cash_on_delivery),
      featured: Number(featured),
      current_stock: Number(current_stock),
      low_stock_quantity: Number(low_stock_quantity),
      discount_type: final_discount_type,
      discount,
      flash_deal_price: flash_deal_price,
      flash_deal_id: flash_deal_id,
      discount_start_date,
      discount_end_date,
      refundable: Number(refundable),
      has_warranty: Boolean(warranty),
      barcode,
      thumbnail_img,
      photos: JSON.stringify(photos),
      min_qty,
      colors: JSON.stringify(colors),
      attributes: JSON.stringify(attributes),
      shipping_type,
      shipping_cost: Number(flat_shipping_cost),
      // est_shipping_days: Number(shipping_days),
      est_shipping_days: shipping_days,
      choice_options: JSON.stringify(choice_options),
      variant_product: variants.length > 0 ? 1 : 0,
      published,
      approved,
      warehouse_stocks
    };

    if (lang === "en") {
      if (req.body.name) productData.name = req.body.name;
      if (req.body.unit) productData.unit = req.body.unit;
      if (req.body.description) productData.description = req.body.description;
    }

    await MainProduct.update(
      { name },
      { where: { id: product.main_product_id }, transaction: t }
    );

    await product.update(productData, { transaction: t });

    // Try to find existing translation
    const translation = await ProductTranslation.findOne({
      where: { product_id: product.id, lang },
      transaction: t
    });


    if (translation) {
      // Update existing
      await translation.update({ name, unit, description }, { transaction: t });
    } else {
      // Create new
      await ProductTranslation.create(
        { product_id: product.id, lang, name, unit, description },
        { transaction: t }
      );
    }



    let itemData = {
      item_name: name,
      category_id: Number(category_id),
      unit,
      product_image: thumbnail_img,
      status: published === 1 ? 'active' : 'inactive',
      skuCode: sku,
      productCode: code,
      price: Number(customer_price),
      alert_qty: Number(low_stock_quantity),
      main_product_id: Number(product.main_product_id),
      brand_id,
      created_by: Number(id),
      updated_by: Number(id),
      is_ecom: 1,
      min_qty,
      added_by,
      barcode_price_tag: barcode,
      member_id,
      company_id,
      warehouse_stocks: warehouse_stocks,
    };



    // return res.json(variants)
    if (variants.length > 0) {
      // 1️⃣ Get all items for this main product
      const allItems = await Item.findAll({
        where: { main_product_id: product.main_product_id },
        attributes: ['id'],
        transaction: t,
      });

      // 2️⃣ Extract all existing item IDs
      const existingIds = allItems.map(i => i.id);

      // 3️⃣ Get incoming IDs from variants
      const incomingIds = variants.map(v => Number(v?.item_id)).filter(id => id);

      // 4️⃣ Determine which items are missing (not in incomingIds)
      const missingItemIds = existingIds.filter(id => !incomingIds.includes(id));

      // 5️⃣ Delete missing items and related data
      if (missingItemIds.length > 0) {
        // Delete ProductStock rows for missing items
        await ProductStock.destroy({
          where: { item_id: missingItemIds },
          transaction: t,
        });

        // Delete StockReport rows for missing items
        await StockReport.destroy({
          where: { item_id: missingItemIds },
          transaction: t,
        });

        // Delete Item rows themselves
        await Item.destroy({
          where: { id: missingItemIds },
          transaction: t,
        });
      }

      for (let i = 0; i < variants.length; i++) {
        const v = variants[i];
        const whereCondition = v.id ? { id: v.id, item_id: v.item_id } : null;
        let stock = null;

        if (whereCondition) {
          stock = await ProductStock.findOne({
            where: whereCondition,
            transaction: t,
          });
        }

        if (stock) {
          let item_info = await Item.findByPk(v.item_id);
          itemData.item_name = `${name}-${v.sku}`;
          itemData.skuCode = v.sku;
          itemData.price = Number(v.customer_price);
          itemData.seller_price = Number(v.admin_price);
          itemData.warehouse_stocks = v.warehouse_stocks;
          itemData.product_image = variantImages[i] ? variantImages[i] : v.deleted_image ? null : item_info.product_image;
          await item_info.update(itemData, { transaction: t });
          await stock.update({
            updated_by: Number(id),
            stock: Number(v.qty)
          }, { transaction: t });
          let stockReport = await StockReport.findOne({
            where: { item_id: v.item_id },
            transaction: t
          });

          if (stockReport) {
            // Update existing stock report
            await stockReport.update({
              product_code: code,
              product_name: name,
              opening_stock: Number(current_stock),
              date: new Date(),
              company_id
            }, { transaction: t });
          }
        } else {

          // Create new
          itemData.item_name = `${name}-${v.sku}`;
          itemData.skuCode = v.sku;
          itemData.price = Number(v.customer_price);
          itemData.seller_price = Number(v.admin_price);
          itemData.badge_no = generateBadgeNo();
          itemData.product_image = variantImages[i] || thumbnail_img;
          itemData.warehouse_stocks = JSON.stringify(v.warehouse_stocks);
          let item = await Item.create(itemData, { transaction: t });
          await ProductStock.create(
            {
              item_id: item.id,
              member_id,
              company_id,
              created_by: Number(id),
              stock: Number(v.qty)
            },
            { transaction: t }
          );

          await StockReport.create({
            item_id: item.id,
            product_code: code,
            product_name: name,
            opening_stock: Number(current_stock),
            date: new Date(),
            company_id
          }, { transaction: t });
        }
      }
    }
    else {
      let item_info = await Item.findOne({
        where: { main_product_id: product.main_product_id },
        transaction: t
      });
      if (item_info) {
        let item = await item_info.update(itemData, { transaction: t });
        let stock = await ProductStock.findOne({
          where: { item_id: item.id },
          transaction: t
        });
        if (stock) {
          // Update existing stock
          await stock.update({
            updated_by: Number(id),
            stock: Number(current_stock),
          }, { transaction: t });
        }
        let stockReport = await StockReport.findOne({
          where: { item_id: item.id },
          transaction: t
        });

        if (stockReport) {
          // Update existing stock report
          await stockReport.update({
            product_code: code,
            product_name: name,
            opening_stock: Number(current_stock),
            date: new Date(),
            company_id
          }, { transaction: t });
        }
      }
    }



    // Update flash deal
    await FlashDealProduct.destroy({ where: { product_id: product.id }, transaction: t });
    if (flash_deal_id) {
      await FlashDealProduct.create({
        product_id: product.id,
        flash_deal_id,
        discount: Number(flash_deal_price),
        discount_type
      }, { transaction: t });
    }



    const embeddingProductImages = await MainProduct.findByPk(req.params.id, {
      include: [{ model: Product, as: "product" }, { model: Item, as: "items" }]
    });
    const imagePaths = [];
    const uploadDir = "uploads/"; // adjust if needed



    // 🔹 1. Thumbnail
    if (embeddingProductImages?.product?.thumbnail_img) {
      imagePaths.push(uploadDir + embeddingProductImages?.product?.thumbnail_img);
    }

    // 🔹 2. Photos (JSON object)
    if (embeddingProductImages?.product?.photos) {
      const photosObj =
        typeof embeddingProductImages?.product?.photos === "string"
          ? JSON.parse(embeddingProductImages?.product?.photos)
          : embeddingProductImages?.product?.photos;

      Object.values(photosObj).forEach((filename) => {
        if (filename) {
          imagePaths.push(uploadDir + filename);
        }
      });
    }

    // 🔹 3. Item images
    if (embeddingProductImages?.items && embeddingProductImages?.items.length > 0) {
      embeddingProductImages?.items.forEach((item) => {
        if (item.product_image) {
          imagePaths.push(uploadDir + item.product_image);
        }
      });
    }
    const uniqueImagePaths = [...new Set(imagePaths)];
    // const embeddings = [];
    const embeddings = await Promise.all(
      uniqueImagePaths.map(async (path) => {
        return await extractFeatures(path); // ✅ RETURN
      })
    );

    


    await Product.update(
      { embeddings },
      {
        where: { id: embeddingProductImages.product.id },
        transaction: t
      }
    );


    await t.commit();

    res.status(200).json({ message: "Product updated successfully" });

  } catch (error) {
    await t.rollback();
    return res.status(500).json({ error: error.message });
  }
});

router.delete("/:mainProductId", async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const mainProductId = req.params.mainProductId;

    // Find all products under this main product
    const products = await Product.findAll({
      where: { main_product_id: mainProductId },
      transaction: t,
    });

    if (!products || products.length === 0) {
      await t.rollback();
      return res.status(404).json({ error: "Products not found for this main_product_id" });
    }

    const productIds = products.map(p => p.id);

    // Find all items under this main product
    const items = await Item.findAll({
      where: { main_product_id: mainProductId },
      transaction: t,
    });
    const itemIds = items.map(i => i.id);

    // Soft delete related ProductStock
    if (itemIds.length > 0) {
      await ProductStock.destroy({ where: { item_id: itemIds }, transaction: t });
      await StockReport.destroy({ where: { item_id: itemIds }, transaction: t });
      await Item.destroy({ where: { id: itemIds }, transaction: t });
    }

    // Soft delete related FlashDealProduct
    await FlashDealProduct.destroy({ where: { product_id: productIds }, transaction: t });

    // Soft delete related Reviews
    await Review.destroy({ where: { product_id: productIds }, transaction: t });

    // Soft delete related ProductTranslations
    await ProductTranslation.destroy({ where: { product_id: productIds }, transaction: t });

    // Soft delete Products
    await Product.destroy({ where: { id: productIds }, transaction: t });

    // Soft delete MainProduct
    await MainProduct.destroy({ where: { id: mainProductId }, transaction: t });

    await t.commit();

    res.json({ message: "Main product and all related data deleted successfully" });
  } catch (err) {
    await t.rollback();
    res.status(500).json({ error: err.message });
  }
});

router.post("/by-category", async (req, res) => {
  try {
    const { category_id, sub_category_id, child_category_id, slug } = req.body;


    // Build dynamic where condition for Product table
    let productWhere = { approved: 1 }; // only approved products
    if (category_id) productWhere.category_id = category_id;
    if (sub_category_id) productWhere.sub_category_id = sub_category_id;
    if (child_category_id) productWhere.child_category_id = child_category_id;

    // Fetch main products with associated products that match the category filters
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
        },
        {
          model: Item,
          as: "items",
          include: [{ model: ProductStock, as: "stock" }],
        },
      ],
      order: [["id", "DESC"]],
    });

    res.json(mainProducts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// TO DO
router.get("/pos/fetch", async (req, res) => {
  try {
    const { search_product, category_id, brand_id } = req.query;
    const { id } = req.user;

    // Build dynamic where condition

    const whereCondition = {}; // only approved products

    if (category_id) whereCondition.category_id = category_id;
    if (brand_id) whereCondition.brand_id = brand_id;
    if (id) whereCondition.user_id = id;
    if (search_product) {

      whereCondition[Op.or] = [
        { name: { [Op.like]: `%${search_product}%` } },
        { barcode: { [Op.like]: `%${search_product}%` } },
      ];
    }


    const mainProducts = await MainProduct.findAll({
      include: [
        {
          model: Product,
          as: "product",
          where: whereCondition,
          include: [
            { model: ProductTranslation, as: "translations" },
            { model: User, as: "user" },
          ],
        },
        {
          model: Item,
          as: "items",
          include: [{ model: ProductStock, as: "stock" }],
        },
      ],
      order: [["id", "DESC"]],
    });

    res.json(mainProducts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.post("/search", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).send("No file uploaded.");
    const newEmbedding = await extractFeatures(req.file.path);
    fs.unlinkSync(req.file.path);

    const products = await Product.findAll();
    const results = products
      .map((product) => {
        if (!product.embeddings || !Array.isArray(product.embeddings))
          return { product, similarity: 0 };
        const sims = cosineSimilarity2D(newEmbedding, product.embeddings);
        const similarity = sims.length > 0 ? Math.max(...sims) : 0;

        return { product, similarity };
      })
      .filter((r) => r.similarity >= 0.5)
      .sort((a, b) => b.similarity - a.similarity);


    res.json(results.slice(0, 10).map((r) => r.product));
  } catch (error) {
    console.error(error);
    res.status(500).send("Server error");
  }
});



export default router;