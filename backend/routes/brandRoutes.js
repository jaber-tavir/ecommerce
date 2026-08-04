import express from "express";
import multer from "multer";
import path from "path";
import { Op } from "sequelize";

import Brand from "../models/brand.js";
import BrandTranslation from "../models/brand_translation.js";

const router = express.Router();


const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/"); // Make sure this folder exists
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    },
});

const upload = multer({ storage });

router.get('/get-brands', async (req, res) => {
    try {
        const brands = await Brand.findAll();
        res.json(brands);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/', async (req, res) => {
    try {
        const { search, page = "1", per_page = "10" } = req.query;
        const pageNumber = parseInt(page, 10);
        const pageSize = parseInt(per_page, 10);
        const whereCondition =
            search && search.trim() !== "" // only filter if search is not empty
                ? {
                    name: {
                        [Op.like]: `%${search}%`,
                    },
                }
                : {}; // no filtering when empty

        const brands = await Brand.findAll({
            where: whereCondition,
            limit: pageSize,
            offset: (pageNumber - 1) * pageSize,
            order: [["id", "ASC"]],
        });

        const total = await Brand.count({ where: whereCondition });


        res.json({
            data: brands,
            total,
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/', upload.fields([
    { name: "logo", maxCount: 1 },
]), async (req, res) => {
    try {
        const name = req.body.name;
        let slug = name.toLowerCase().replace(/\s+/g, '-');

        // Check if the slug already exists
        let existing = await Brand.findOne({ where: { slug } });
        let counter = 1;

        while (existing) {
            slug = `${name.toLowerCase().replace(/\s+/g, '-')}-${counter}`;
            existing = await Brand.findOne({ where: { slug } });
            counter++;
        }

        const brand = await Brand.create({
            ...req.body,
            logo: req.files?.logo?.[0]?.filename || null,
            slug
        });

        const translation = await BrandTranslation.create({
            name: req.body.name,
            lang: req.body?.lang || "en",
            brand_id: brand.id
        });

        res.status(201).json(brand);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const brand = await Brand.findByPk(req.params.id, {
            include: { model: BrandTranslation, as: 'translations' }
        });
        if (!brand) return res.status(404).json({ error: 'Brand not found' });
        res.json(brand);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id', upload.single("logo"), async (req, res) => {
    try {
        const brandId = req.params.id;
        const brand = await Brand.findByPk(req.params.id);
        if (!brand) return res.status(404).json({ error: "Brand not found" });

        // const updateData = {
        //     name: req.body.name ?? brand.name,
        //     meta_title: req.body.meta_title ?? brand.meta_title,
        //     meta_description: req.body.meta_description ?? brand.meta_description,
        // };
        const updatedData = { ...req.body };
        if (req.file) {
            updatedData.logo = req.file.filename;
        } else if (req.body.logoPreview) {
            updatedData.logo = brand.logo;
        }

        // Handle translations
        const lang = req.body?.lang || "en";
        if (lang === "en" && req.body.name) {
            updatedData.name = req.body.name;
        } else {
            delete updatedData.name;
        }

        await brand.update(updatedData);

        let translation = await BrandTranslation.findOne({
            where: { brand_id: brandId, lang },
        });
        if (translation) {
            await translation.update({ name: req.body.name });
        } else {
            // Create new translation
            await BrandTranslation.create({
                name: req.body.name,
                lang,
                brand_id: brandId,
            });
        }
        res.status(200).json(brand);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const user = await Brand.findByPk(req.params.id);
        if (!user) return res.status(404).json({ error: 'Brand not found' });
        await user.destroy();
        res.json({ message: 'Brand deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
