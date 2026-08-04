import express from "express";
import { Op } from "sequelize";
import multer from "multer";

import AttributeValue from "../models/attribute_value.js";
import authorize from "../middleware/authorize.js";

const router = express.Router();
const upload = multer();

// GET list with optional search & pagination
router.get("/", async (req, res) => {
  try {
    const { search, page = "1", per_page = "10" } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    let whereCondition = { attribute_id: 1 };
    if (search && search.trim() !== "") {
      whereCondition = {
        ...whereCondition,
        value: { [Op.like]: `%${search}%` },
      };
    }

    const values = await AttributeValue.findAll({
      where: whereCondition,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
    });

    const total = await AttributeValue.count({ where: whereCondition });

    res.json({ data: values, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new attribute value
router.post("/", upload.none(), async (req, res) => {
  try {
    const data = await AttributeValue.create({
      value: req.body.name,
      attribute_id: 1,
    });
    res.status(201).json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all attribute values
router.get("/get-attribute-value", async (req, res) => {
  try {
    const attribute_values = await AttributeValue.findAll();
    res.json(attribute_values);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get by ID
router.get("/:id", async (req, res) => {
  try {
    const data = await AttributeValue.findByPk(req.params.id);
    if (!data) return res.status(404).json({ error: "Data not found" });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update by ID
router.put("/:id", async (req, res) => {
  try {
    const data = await AttributeValue.findByPk(req.params.id);
    if (!data) return res.status(404).json({ error: "Data not found" });
    await data.update(req.body);
    res.json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete by ID
router.delete("/:id", async (req, res) => {
  try {
    const data = await AttributeValue.findByPk(req.params.id);
    if (!data) return res.status(404).json({ error: "Data not found" });
    await data.destroy();
    res.json({ message: "Data deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Export router as default for ES Modules
export default router;
