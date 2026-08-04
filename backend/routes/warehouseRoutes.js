import express from "express";
import { Op } from "sequelize";
import multer from "multer";
import { sequelize } from "../config/db.js";
import models from "../models/index.js";

const { Warehouse,Country,State,City } = models;

const router = express.Router();
const upload = multer();

/**
 * GET: Warehouse List (pagination + search)
 */
router.get("/", async (req, res) => {
  try {
    const { id: userId } = req.user;
    const {
      search,
      page = "1",
      per_page = "10",
    } = req.query;

    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    let whereCondition = {
      user_id: userId,
    };

    // 🔍 Search by title / contact person / phone
    if (search) {
      whereCondition = {
        ...whereCondition,
        [Op.or]: [
          { title: { [Op.like]: `%${search}%` } },
          { contact_person: { [Op.like]: `%${search}%` } },
          { phone: { [Op.like]: `%${search}%` } },
        ],
      };
    }

    const warehouses = await Warehouse.findAll({
      where: whereCondition,
        include: [
            {
              model: Country,
              as: "country"
            },
            { model: State, as: "state" },
            { model: City, as: "city" }
          ],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
    });

    const total = await Warehouse.count({ where: whereCondition });

    res.json({
      data: warehouses,
      total,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.get("/get-warehouses", async (req, res) => {
  try {
    const { id: userId } = req.user;
    const {
      search,
      page = "1",
      per_page = "10",
    } = req.query;

    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    let whereCondition = {
      user_id: userId,
      status: 1,
    };

    // 🔍 Search by title / contact person / phone
    if (search) {
      whereCondition = {
        ...whereCondition,
        [Op.or]: [
          { title: { [Op.like]: `%${search}%` } },
          { contact_person: { [Op.like]: `%${search}%` } },
          { phone: { [Op.like]: `%${search}%` } },
        ],
      };
    }

    const warehouses = await Warehouse.findAll({
      where: whereCondition,
        include: [
            {
              model: Country,
              as: "country"
            },
            { model: State, as: "state" },
            { model: City, as: "city" }
          ],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
    });

    const total = await Warehouse.count({ where: whereCondition });

  
     res.status(200).json(warehouses);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST: Create Warehouse
 */
router.post("/", upload.none(), async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id: userId } = req.user;

    const {
      title,
      contact_person,
      phone,
      country_id,
      state_id,
      city_id,
      postal_code,
      status,
      address,
    } = req.body;

    const warehouseData = {
      user_id: userId,
      title,
      contact_person,
      phone,
      country_id,
      state_id,
      city_id,
      postal_code,
      status: status ?? 1,
      address
    };

    await Warehouse.create(warehouseData, { transaction: t });
    await t.commit();

    res.status(201).json({
      message: "Warehouse created successfully",
    });
  } catch (err) {
    await t.rollback();
    res.status(500).json({ error: err.message });
  }
});

/**
 *  GET: Single Warehouse
 */
router.get("/:id", async (req, res) => {
  try {
    const { id: userId } = req.user;

    const warehouse = await Warehouse.findOne({
      where: {
        id: req.params.id,
        user_id: userId,
      },
    });

    if (!warehouse) {
      return res.status(404).json({ error: "Warehouse not found" });
    }

    res.json({ data: warehouse });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * PUT: Update Warehouse
 */
router.put("/:id", upload.none(), async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id: userId } = req.user;

    const warehouse = await Warehouse.findOne({
      where: {
        id: req.params.id,
        user_id: userId,
      },
    });

    if (!warehouse) {
      await t.rollback();
      return res.status(404).json({ error: "Warehouse not found" });
    }

    await warehouse.update(req.body, { transaction: t });
    await t.commit();

    res.json({
      message: "Warehouse updated successfully",
    });
  } catch (err) {
    await t.rollback();
    res.status(500).json({ error: err.message });
  }
});

/**
 * DELETE: Warehouse
 */
router.delete("/:id", async (req, res) => {
  try {
    const { id: userId } = req.user;

    const warehouse = await Warehouse.findOne({
      where: {
        id: req.params.id,
        user_id: userId,
      },
    });

    if (!warehouse) {
      return res.status(404).json({ error: "Warehouse not found" });
    }

    await warehouse.destroy();

    res.json({
      message: "Warehouse deleted successfully",
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
