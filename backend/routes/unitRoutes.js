import express from "express";
import multer from "multer";
import { Op } from "sequelize";

import Unit from "../models/unit.js";

const router = express.Router();

const upload = multer();

router.get('/get-units', async (req, res) => {
    try {

        const data = await Unit.findAll();
        if (!data.length) {
            return res.status(404).json({ error: "Unit not found" });
        }
        res.status(200).json(data);
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});





export default router;
