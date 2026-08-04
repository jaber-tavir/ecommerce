import express from "express";
import multer from "multer";
import path from "path";
import { Op } from "sequelize";
import models from "../models/index.js";
import { sequelize } from "../config/db.js";
const { Blog } = models;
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
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

router.get('/', async (req, res) => {
    try {
        const { search, page = "1", per_page = "10", start_date, end_date } = req.query;
        const pageNumber = parseInt(page, 10);
        const pageSize = parseInt(per_page, 10);
        let whereCondition = {};

        if (search && search.trim() !== "") {
            whereCondition.title = { [Op.like]: `%${search}%` };
        }

        if (start_date && end_date) {
            whereCondition.created_at = {
                [Op.between]: [start_date, end_date],
            };
        }

        const pages = await Blog.findAll({
            where: whereCondition,
            limit: pageSize,
            offset: (pageNumber - 1) * pageSize,
            order: [["id", "DESC"]],
        });
        const total = await Blog.count({ where: whereCondition });
        res.json({
            data: pages,
            total,
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post("/", upload.any(), async (req, res) => {
    const t = await sequelize.transaction(); // start transaction
    try {
        const { link, content, short_content, title, meta_title, meta_keyword, meta_description } = req.body;

        if (!link || !title || !short_content || !content || content.replace(/<[^>]*>/g, "").trim() === "") {
            await t.rollback();
            return res.status(400).json({ error: "Title, Slug, Short Description and Description are required" });
        }

        let slug = link.toLowerCase().replace(/\s+/g, '-');
        let existing = await Blog.findOne({ where: { slug } });
        let counter = 1;
        while (existing) {
            slug = `${link.toLowerCase().replace(/\s+/g, '-')}-${counter}`;
            existing = await Blog.findOne({ where: { slug } });
            counter++;
        }

        const banner = req.files?.find(f => f.fieldname === "banner")?.filename || null;
        const meta_img = req.files?.find(f => f.fieldname === "logo")?.filename || null;
        const pageData = {
            slug,
            title,
            short_description: short_content,
            description: content,
            banner,
            meta_title, meta_keyword, meta_description,
            meta_img,
            status: 1,
            category_id: 0
        };
        const data = await Blog.create(pageData, { transaction: t });

        await t.commit();
        res.status(201).json({ message: "New blog created successfully." });
    } catch (err) {
        await t.rollback();
        res.status(500).json({ message: err.message });
    }
});

router.post("/change-status", async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.body;

    const blog = await Blog.findByPk(id, { transaction: t });
    if (!blog) {
      await t.rollback();
      return res.status(404).json({ error: "Blog not found" });
    }

    // ✅ Toggle status: if 1 → 0, if 0 → 1
    const newStatus = blog.status === 1 ? 0 : 1;

    await blog.update({ status: newStatus }, { transaction: t });

    await t.commit();
    res.status(200).json({
      message: `Blog status updated to ${newStatus}`
    });
  } catch (err) {
    await t.rollback();
    res.status(500).json({ error: err.message });
  }
});


router.get('/:id', async (req, res) => {
    try {
        const data = await Blog.findByPk(req.params.id);
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put("/:id", upload.any(), async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        const { content, short_content, title, meta_title, meta_keyword, meta_description, bannerPreview, logoPreview } = req.body;

        if (!title || !short_content || !content || content.replace(/<[^>]*>/g, "").trim() === "") {
            await t.rollback();
            return res.status(400).json({ error: "Title, Short Description and Description are required" });
        }
        // 1️⃣ Update Page
        const blog = await Blog.findByPk(id, { transaction: t });
        if (!blog) {
            await t.rollback();
            return res.status(404).json({ error: "Blog not found" });
        }

        const banner = req.files?.find(f => f.fieldname === "banner")?.filename || (bannerPreview ? Blog.banner : null);
        const meta_img = req.files?.find(f => f.fieldname === "logo")?.filename || (logoPreview ? Blog.meta_img : null);
        const pageData = {
            title,
            short_description: short_content,
            description: content,
            banner,
            meta_title, meta_keyword, meta_description,
            meta_img,
            category_id: 0
        };

        await blog.update(pageData, { transaction: t })
        await t.commit();
        res.status(200).json({ message: "Blog updated successfully" });

    } catch (err) {
        await t.rollback();
        res.status(500).json({ error: err.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const data = await Blog.findByPk(req.params.id);
        if (!data) return res.status(404).json({ error: 'Blog not found' });
        await data.destroy();
        res.json({ message: 'Blog deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;