import express from "express";
import multer from "multer";
import path from "path";
import { Op } from "sequelize";
import models from "../models/index.js";
import FlashDeal from "../models/flash_deal.js";
const { EmailTemplate } = models;
import { sequelize } from "../config/db.js";
const router = express.Router();
const upload = multer();

router.get('/:type', async (req, res) => {
    try {
        const { search, page = "1", per_page = "10" } = req.query;
        const { type } = req.params;
        const pageNumber = parseInt(page, 10);
        const pageSize = parseInt(per_page, 10);
        const allowed = ["admin", "customer", "all", "seller"];
        let whereCondition = { receiver : "none" };
        if (type) {
            if (!allowed.includes(type)) {
                return res.status(400).json({ error: "Not Found." });
            }
            whereCondition.receiver = type;
        }
        if (search && search.trim() !== "") {
            whereCondition.subject = { [Op.like]: `%${search}%` };
        }

        const items = await EmailTemplate.findAll({
            where: whereCondition,
            limit: pageSize,
            offset: (pageNumber - 1) * pageSize,
            order: [["id", "ASC"]],
        });

        const total = await EmailTemplate.count({ where: whereCondition });

        res.json({
            data: items,
            total,
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const item = await EmailTemplate.findByPk(id,{attributes:['id','default_text','email_type','subject']});
        res.json(item);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id', upload.none(), async (req, res) => {
    try {
        const { type, subject, content } = req.body;
        const { id } = req.params;
        if (!subject || !content || content.replace(/<[^>]*>/g, "").trim() === "") return res.status(400).json({ error: "Subject and Default Text are required" });
        const item = await EmailTemplate.findByPk(id);
        if(!item) return res.status(404).json({ error: "Items not found" });
        await item.update({subject, default_text:content });
        res.json({ message: "Email template updated successfully." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


export default router;