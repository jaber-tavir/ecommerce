import express from "express";
import { Op } from "sequelize";
import { sequelize } from "../config/db.js";
import models from "../models/index.js";
const { Area, AreaValue, District, User, Division, State, Country } = models;
const router = express.Router();
import multer from "multer";
const upload = multer();

router.get("/", async (req, res) => {
  try {
    const shippingConfig = Number(process.env.SHIPPING_CONFIG);
    const { search, page = "1", per_page = "10" } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    let whereCondition = {};
    if (search && search.trim() !== "") {
      whereCondition = {
        ...whereCondition,
        title: { [Op.like]: `%${search}%` },
      };
    }

    // SHIPPING CONFIG CONDITION
    if (shippingConfig === 1) {
      // Show Country-based Areas
      whereCondition = {
        ...whereCondition,
        division_id: null,
        country_id: { [Op.ne]: null }
      };
    } else {
      // Show Division-based Areas
      whereCondition = {
        ...whereCondition,
        division_id: { [Op.ne]: null },
        country_id: null     // optional — depends on your logic
      };
    }

    const values = await Area.findAll({
      where: whereCondition,
      include: [{ model: Division, as: "division" }, { model: Country, as: "country" }, { model: AreaValue, as: "area_values", include: [{ model: District, as: "district" }, { model: State, as: "state" }] }],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
    });
    const total = await Area.count({ where: whereCondition });
    res.json({ data: values, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', upload.none(), async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const shippingConfig = Number(process.env.SHIPPING_CONFIG);
    const { id } = req.user;
    const {
      title,
      price,
      extra_price,
      after_weight,
      division_id,
      country_id,
      items
    } = req.body;

    const key = shippingConfig === 1 ? "state_id" : "district_id";



    if (!title || !price || !extra_price || !after_weight || (!key) || !items) {
      await t.rollback();
      return res.status(404).json({ error: "Please try to fill up all required items" });
    }

    let itemsRaw = JSON.parse(items);

    if (itemsRaw.length == 0) {
      await t.rollback();
      return res.status(404).json({ error: "Please try to fill up all required items" });
    }

    // const safeInt = (val) => (val === "" || val === undefined ? null : val);

    const user = await User.findByPk(id);
    if (!user) {
      await t.rollback();
      return res.status(404).json({ error: "User not found" });
    }

    const storeData = {
      title,
      price,
      extra_price,
      after_weight,

      [shippingConfig === 1 ? "country_id" : "division_id"]:
        shippingConfig === 1 ? country_id : division_id,
      user_id: id
    };

    const area = await Area.create(storeData, { transaction: t });

    for (const item of itemsRaw) {
      const isExists = await AreaValue.findOne({
        where: { [key]: Number(item.value) }
      });

      // const isExists = await AreaValue.findOne({ where: { district_id: Number(item.value) } });
      if (isExists) {
        await t.rollback();
        return res.status(401).json({ message: `${item?.label} already exists.` });
      }
      await AreaValue.create({ area_id: area.id, [key]: item.value, }, { transaction: t });
    }

    await t.commit();
    return res.status(200).json({
      message: "Area created successfully"
    });

  } catch (err) {
    await t.rollback();
    return res.status(500).json({ error: err.message });
  }
});

router.put('/:id', upload.none(), async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const shippingConfig = Number(process.env.SHIPPING_CONFIG);
    const key = shippingConfig === 1 ? "state_id" : "district_id";
    const { id } = req.user;
    const {
      title,
      price,
      extra_price,
      after_weight,
      division_id,
      country_id,
      items
    } = req.body;



    if (!title || !price || !extra_price || !after_weight || !items) {
      await t.rollback();
      return res.status(404).json({ error: "Please try to fill up all required items" });
    }

    let itemsRaw = JSON.parse(items);

    if (itemsRaw.length == 0) {
      await t.rollback();
      return res.status(404).json({ error: "Please try to fill up all required items" });
    }

    // const safeInt = (val) => (val === "" || val === undefined ? null : val);

    const user = await User.findByPk(id);
    if (!user) {
      await t.rollback();
      return res.status(404).json({ error: "User not found" });
    }

    const area = await Area.findByPk(req.params.id);
    if (!area) {
      await t.rollback();
      return res.status(404).json({ error: "Area not found" });
    }

    const storeData = {
      title,
      price,
      extra_price,
      after_weight,
      [shippingConfig === 1 ? "country_id" : "division_id"]:
        shippingConfig === 1 ? country_id : division_id,
      user_id: id
    };

    await area.update(storeData, { transaction: t });

    await AreaValue.destroy({
      where: { area_id: req.params.id },
      transaction: t
    });

    for (const item of itemsRaw) {
      const isExists = await AreaValue.findOne({ where: { [key]: Number(item.value), area_id: { [Op.not]: req.params.id }, } });
      if (isExists) {
        await t.rollback();
        return res.status(401).json({ message: `${item?.label} already exists.` });
      }
      await AreaValue.create({ area_id: area.id, [key]: item.value, }, { transaction: t });
    }

    await t.commit();
    return res.status(200).json({
      message: "Area updated successfully"
    });

  } catch (err) {
    await t.rollback();
    return res.status(500).json({ error: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const shippingConfig = Number(process.env.SHIPPING_CONFIG);
    const area = await Area.findByPk(req.params.id, {
      include: [{ model: Division, as: "division" }, { model: Country, as: "country" }, { model: AreaValue, as: "area_values", include: [{ model: District, as: "district" }, { model: State, as: "state" }] }],
    });
    if (!area) return res.status(404).json({ error: "Area not found" });

    if (shippingConfig === 1) {
      const stateIds = area.area_values.map((av) => av.state_id);
      const states = await State.findAll({
        where: { country_id: area.country_id },
      });

      return res.json({ area, states });
    }
    const districtIds = area.area_values.map((av) => av.district_id);
    const districts = await District.findAll({
      where: { division_id: area.division_id },
    });

    res.json({ area, districts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id: userId } = req.user;
    const user = await User.findByPk(userId, { transaction: t });
    if (!user) {
      await t.rollback();
      return res.status(404).json({ error: "User not found" });
    }

    const area = await Area.findByPk(req.params.id, { transaction: t });
    if (!area) {
      await t.rollback();
      return res.status(404).json({ error: 'Area not found' });
    }

    // Delete related AreaValue rows
    await AreaValue.destroy({
      where: { area_id: req.params.id },
      transaction: t
    });

    // Delete the Area
    await area.destroy({ transaction: t });

    await t.commit();
    res.json({ message: 'Area deleted successfully' });

  } catch (err) {
    await t.rollback();
    res.status(500).json({ error: err.message });
  }
});


export default router;