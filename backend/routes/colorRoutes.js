import express from "express";
import multer from "multer";
import { Op } from "sequelize";

import Color from "../models/color.js";

const router = express.Router();

const upload = multer();

router.get('/get-color', async (req, res) => {
    try {
       
        const data = await Color.findAll();
        if (!data.length) {
            return res.status(404).json({ error: "Color not found" });
        }
        res.status(200).json(data);
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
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

        const colors = await Color.findAll({
            where: whereCondition,
            limit: pageSize,
            offset: (pageNumber - 1) * pageSize,
            order: [["id", "DESC"]],
        });
        const total = await Color.count({ where: whereCondition });
        res.json({
            data: colors,
            total,
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/', upload.none(), async (req, res) => {
    try {
        const { name } = req.body;



        const existing = await Color.findOne({ where: { name } });

        if (existing) {

            return res.status(200).json(existing);
        }

        const color = await Color.create(req.body);

        return res.status(201).json(color);

    } catch (err) {
        return res.status(400).json({ error: err.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const user = await Color.findByPk(req.params.id);
        if (!user) return res.status(404).json({ error: 'Color not found' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const color = await Color.findByPk(req.params.id);
        if (!color) return res.status(404).json({ error: 'Color not found' });
        await color.update(req.body);
        res.json(color);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const user = await Color.findByPk(req.params.id);
        if (!user) return res.status(404).json({ error: 'Color not found' });
        await user.destroy();
        res.json({ message: 'Color deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
