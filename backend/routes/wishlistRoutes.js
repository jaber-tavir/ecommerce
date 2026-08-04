import express from "express";
import { Op } from "sequelize";
import multer from "multer";
import { sequelize } from "../config/db.js";
import models from "../models/index.js";
const {
  Wishlist,
  MainProduct,
  Product,
  Item,
  ProductTranslation,
  ProductStock,
  StockReport,
  Review,
  FlashDealProduct,
  FlashDeal,
  User,
  Setting,
  Brand
} = models;
const router = express.Router();
const upload = multer();

router.get("/", async (req, res) => {
  try {
    const { id: userId } = req.user;
    const {
      search,
      page = "1",
      per_page = "10",
      start_date,
      end_date,
    } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);
    // Base condition: status = 0
    let whereCondition = { user_id: userId };




    const wishlists = await Wishlist.findAll({
      where: whereCondition,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
      include: [
        {
          model: MainProduct,
          as: "main_product",
          include: [
            { model: Wishlist, as: 'wishlists', required: false, where: {user_id : req?.user?.id || 0}},
            {
              model: Product,
              as: "product",
              include: [
                { model: ProductTranslation, as: "translations" },
                { model: FlashDealProduct, as: "flashDeal", include: { model: FlashDeal, as: "flash" } },
                { model: User, as: "user" },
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
              ],
            },
          ],
        },
      ],
    });
    const total = await Wishlist.count({ where: whereCondition });
    res.json({
      data: wishlists,
      total

    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", upload.none(), async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { product_id } = req.body;
    const { id: userId } = req.user;

    if (!product_id) {
      await t.rollback();
      return res.status(400).json({ error: "Product id required" });
    }

    // check if already in wishlist
    const check_wishlist = await Wishlist.findOne({
      where: { product_id, user_id: userId },
    });

    if (!check_wishlist) {
      const pageData = {
        product_id,
        user_id: userId,
      };

      await Wishlist.create(pageData, { transaction: t });
      await t.commit();

      return res.status(201).json({
        message: "Wishlist added successfully.",
      });
    } else {
      await t.rollback();
      return res.status(409).json({
        message: "Product already in wishlist.",
      });
    }
  } catch (err) {
    await t.rollback();
    console.error(err);
    return res.status(500).json({ message: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id: userId } = req.user;

    const check_wishlist = await Wishlist.findOne({
      where: { product_id: req.params.id, user_id: userId },
    });

    const data = await Wishlist.findByPk(req.params.id);
    if (!check_wishlist) return res.status(404).json({ error: "Product not found" });
    await check_wishlist.destroy();
    res.json({ message: "Product deleted from wishlist" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
