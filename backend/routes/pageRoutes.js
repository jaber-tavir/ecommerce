import express from "express";
import multer from "multer";
import path from "path";
import { Op } from "sequelize";
import models from "../models/index.js";
import { sequelize } from "../config/db.js";

const { Page, PageTranslation, Category, Brand, Product, Setting, MainProduct } = models;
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
    limits: { fileSize: 10 * 1024 * 1024 }, // 2MB limit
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

        const pages = await Page.findAll({
            where: whereCondition,
            //   include: [
            //     { model: OrderDetail, as: "order_details", include: { model: User, as: "seller", include: { model: Shop, as: "shop" } } },
            //     { model: User, as: "customer" },
            //     { model: User, as: "seller", include: [{ model: Shop, as: "shop" }] },
            //   ],
            limit: pageSize,
            offset: (pageNumber - 1) * pageSize,
            order: [["id", "DESC"]],
        });
        const total = await Page.count({ where: whereCondition });
        res.json({
            data: pages,
            total,
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/appearance', async (req, res) => {
    try {
        const categories = await Category.findAll({ where: {level:0}, attributes: ['id', 'name'] });
        const brands = await Brand.findAll({ attributes: ['id', 'name'] });
        const mainProducts = await MainProduct.findAll({
            include: [
                {
                    model: Product,
                    as: "product",
                    where: { published: 1, approved: 1 },
                    attributes: ["id", "name", "main_product_id"],
                    required: true,
                },
            ],
            attributes: [], // exclude MainProduct fields if not needed
            raw: false,     // keep nested objects for mapping
        });
        const products = mainProducts.map(mp => ({
            id: mp.product.main_product_id,
            name: mp.product.name,
        }));
        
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
            "link_widget_3_link"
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

        res.json({ categories, brands, products, settings: result });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});



router.post("/appearance", upload.any(), async (req, res) => {

    // return res.json(req.body)
    const t = await sequelize.transaction();
    try {
        const settingTypes = [
            "home_banners",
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
            "home_section_3_image",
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
            "link_widget_3_link"
        ];

        const settings = {};

        const deletedFiles = req.body.deletedFiles || [];
        // Find or create all settings
        for (const type of settingTypes) {
            const [setting] = await Setting.findOrCreate({
                where: { type },
                defaults: { value: "" },
                transaction: t,
            });
            settings[type] = setting;
        }

        // Handle body data
        for (const type of settingTypes) {
            // Skip file types
            if (type === "home_section_1_image" || type === "home_banners" || type === "home_section_3_image") continue;

            if (req.body[type]) {
                let value = req.body[type];

                // Convert arrays to JSON string if needed
                if (Array.isArray(value)) value = JSON.stringify(value);

                await Setting.update(
                    { value },
                    { where: { type }, transaction: t }
                );
            }
        }

        // Handle file uploads
        const uploadedFiles = req.files;


        const fileTypes = ["home_section_1_image", "home_banners", "home_section_3_image"];

        for (const fileType of fileTypes) {

            // fetch previous array from DB
            const setting = await Setting.findOne({ where: { type: fileType }, transaction: t });

            let previousFiles = [];
            if (setting && setting.value) {
                try {
                    previousFiles = JSON.parse(setting.value); // example: ["null","old.jpg","null"]
                } catch {
                    previousFiles = [];
                }
            }

            // remove deleted files (replace with "null")
            for (let i = 0; i < previousFiles.length; i++) {
                if (deletedFiles.includes(previousFiles[i])) {
                    previousFiles[i] = "null";
                }
            }
            //    return res.json(previousFiles)

            // find uploaded images with index: home_section_1_image[2]
            const matchedFiles = uploadedFiles.filter(f => f.fieldname.startsWith(fileType + "["));

            for (const file of matchedFiles) {
                const indexMatch = file.fieldname.match(/\[(\d+)\]/); // extract index
                if (indexMatch) {
                    const index = parseInt(indexMatch[1], 10);

                    // Ensure array has enough length
                    while (previousFiles.length <= index) {
                        previousFiles.push("null");
                    }

                    // Replace that index with filename
                    previousFiles[index] = file.filename;
                }
            }
            if (fileType === "home_banners" && matchedFiles.length > 0) {
                previousFiles = matchedFiles.map(f => f.filename ? f.filename : f);
            }

            // save final array (with nulls preserved)
            await Setting.update(
                { value: JSON.stringify(previousFiles) },
                { where: { type: fileType }, transaction: t }
            );
        }

        await t.commit();

        res.json({ success: true });
    } catch (err) {
        await t.rollback();
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});


router.post("/", upload.any(), async (req, res) => {
    const t = await sequelize.transaction(); // start transaction
    try {
        const { link, content, title, meta_title, meta_keyword, meta_description } = req.body;

        if (!link || !title || !content || content.replace(/<[^>]*>/g, "").trim() === "") {
            await t.rollback();
            return res.status(400).json({ error: "Title, Link, and Content are required" });
        }

        let slug = link.toLowerCase().replace(/\s+/g, '-');
        let existing = await Page.findOne({ where: { slug } });
        let counter = 1;

        while (existing) {
            slug = `${link.toLowerCase().replace(/\s+/g, '-')}-${counter}`;
            existing = await Page.findOne({ where: { slug } });
            counter++;
        }

        let type = `${slug.toLowerCase().replace(/-/g, '_')}_page`;
        const logo = req.files?.find(f => f.fieldname === "logo")?.filename || null;
        const pageData = {
            type,
            slug,
            title,
            content,
            meta_title, meta_keyword, meta_description,
            meta_image: logo
        };
        const data = await Page.create(pageData, { transaction: t });
        await PageTranslation.create({ title, content, lang: "en", page_id: data.id }, { transaction: t })
        await t.commit();
        res.status(201).json({ message: "New page created successfully." });
    } catch (err) {
        await t.rollback();
        res.status(500).json({ error: err.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const data = await Page.findByPk(req.params.id, {
            include: { model: PageTranslation, as: "translations" },
        });

        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put("/:id", upload.any(), async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        const {
            title,
            content,
            link,
            meta_title,
            meta_description,
            meta_keyword,
            lang,
            logoPreview
        } = req.body;

        if (!title || !content || !link || !lang) {
            await t.rollback();
            return res.status(400).json({ error: "Title, content, link, and lang are required" });
        }

        // Normalize slug from link
        const slug = link.replace(/^https?:\/\/[^\/]+\/?/i, "").replace(/\/$/, ""); // get last part
        const type = `${slug.replace(/-/g, "_")}_page`;

        // 1️⃣ Update Page
        const page = await Page.findByPk(id, { transaction: t });
        if (!page) {
            await t.rollback();
            return res.status(404).json({ error: "Page not found" });
        }

        const logo = req.files?.find(f => f.fieldname === "logo")?.filename || (logoPreview ? page.meta_image : null);

        if (lang === "en") {
            await page.update({ title, content, meta_title, meta_description, meta_keyword, meta_image: logo }, { transaction: t });
        } else {
            await page.update({ meta_title, meta_description, meta_keyword, meta_image: logo }, { transaction: t });
        }

        // 2️⃣ Update or Create PageTranslation
        const [translation, created] = await PageTranslation.findOrCreate({
            where: { page_id: id, lang },
            defaults: { title, content },
            transaction: t
        });

        if (!created) {
            await translation.update({ title, content }, { transaction: t });
        }

        await t.commit();
        res.status(200).json({ message: "Page updated successfully" });

    } catch (err) {
        await t.rollback();
        res.status(500).json({ error: err.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const data = await Page.findByPk(req.params.id);
        if (!data) return res.status(404).json({ error: 'Page not found' });
        await data.destroy();
        res.json({ message: 'Page deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;