import express from "express";
import bcrypt from "bcryptjs";
import { Op } from "sequelize";
import models from "../models/index.js";
import User from "../models/user.js";
import Seller from "../models/seller.js";
const { Division, District, Upazilla, Union, SellerRequest, Shop,City,State,Country } = models;
import { sequelize } from "../config/db.js";

const router = express.Router();


router.get('/request', async (req, res) => {
  try {
    const { search, page = "1", per_page = "10", start_date, end_date } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);
    // Base condition: status = 0
    let whereCondition = { status: 0 };

    if (search && search.trim() !== "") {
      whereCondition.name = { [Op.like]: `%${search}%` };
    }

    if (start_date && end_date) {
      whereCondition.created_at = { [Op.between]: [start_date, end_date] };
    }


    const seller_req = await SellerRequest.findAll({
      where: whereCondition,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
      include:
        [
          { model: Division, as: 'division' },
          { model: District, as: 'district' },
          { model: Upazilla, as: 'upazilla' },
          { model: Union, as: 'union' }
        ]

    });
    const total = await SellerRequest.count({ where: whereCondition });
    res.json({
      data: seller_req,
      total,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.get('/request/:id', async (req, res) => {
  try {
    const data = await SellerRequest.findByPk(req.params.id, {
      include:
        [
          { model: Division, as: 'division' },
          { model: District, as: 'district' },
          { model: Upazilla, as: 'upazilla' },
          { model: Union, as: 'union' }
        ]
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.get('/active', async (req, res) => {
  try {
    const { search, page = "1", per_page = "10", start_date, end_date } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);
    // Base condition: status = 0
    let whereCondition = { user_type: "seller" };

    if (search && search.trim() !== "") {
      whereCondition.name = { [Op.like]: `%${search}%` };
    }

    if (start_date && end_date) {
      whereCondition.created_at = { [Op.between]: [start_date, end_date] };
    }


    const seller_req = await User.findAll({
      where: whereCondition,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
      include:
        [
          { model: Division, as: 'division' },
          { model: District, as: 'district' },
          { model: Upazilla, as: 'upazilla' },
          { model: Union, as: 'union' }
        ]

    });
    const total = await User.count({ where: whereCondition });
    res.json({
      data: seller_req,
      total,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.get('/active/:id', async (req, res) => {
  try {
    let whereCondition = { user_type: "seller" };
    const data = await User.findByPk(req.params.id, {
      where: whereCondition,
      include:
        [
          { model: Division, as: 'division' },
          { model: District, as: 'district' },
          { model: Upazilla, as: 'upazilla' },
          { model: Union, as: 'union' },
          { model: Seller, as: 'seller' },
          { model: Shop, as: 'shop',
            include:
        [
          { model: Country, as: 'countryName' },
          { model: State, as: 'stateName' },
          { model: City, as: 'cityName' },
          
        ]
           },
        ]
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/active/ban-unban', async (req, res) => {
  try {
    const { id } = req.body
    let whereCondition = { user_type: "seller" };
    const data = await User.findByPk(id, {
      where: whereCondition
    });
    if (!data) return res.status(404).json({ error: 'Seller not found' });
    if (data.status !== "banned") {
      await data.update({ status: "banned" });
      res.status(201).json({ message: "Seller Ban Successfully" });
    }
    else {
      await data.update({ status: "active" });
      res.status(201).json({ message: "Seller Active Successfully" });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.post('/request/approve', async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.body;
    const data = await SellerRequest.findByPk(id);
    if (!data) {
      await t.rollback();
      return res.status(404).json({ error: 'Seller not found' });
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash("defaultPassword123", saltRounds);

    const newUser = await User.create({
      name: `${data.first_name} ${data.last_name}`,
      first_name: data.first_name,
      last_name: data.last_name,
      user_type: "seller",
      email: data.email,
      phone: data.phone,
      division_id: data.division_id,
      district_id: data.district_id,
      upazilla_id: data.upazilla_id,
      union_id: data.union_id,
      address: data.address,
      password: hashedPassword,
    }, { transaction: t });

    const newSeller = await Seller.create({
      user_id: newUser.id,
      business_name: data.shop_name,
      division_id: data.division_id,
      district_id: data.district_id,
      upazilla_id: data.upazilla_id,
      union_id: data.union_id,
      address: data.address,
    }, { transaction: t });

    const newShop = await Shop.create({
      user_id: newUser.id,
      name: data.shop_name,
      address: data.address,
      phone: data.phone,
    }, { transaction: t });

    await data.update({ status: 1 }, { transaction: t });

    await t.commit();
    return res.status(201).json({
      message: "Seller approved and created successfully"
    });

  } catch (error) {
    await t.rollback();
    return res.status(500).json({ error: error.message });
  }
});


// Get user by id
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update user
router.put('/:id', async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    await user.update(req.body);
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete user
router.delete('/request/:id', async (req, res) => {
  try {
    const data = await SellerRequest.findByPk(req.params.id);
    if (!data) return res.status(404).json({ error: 'Seller not found' });
    await data.destroy();
    res.json({ message: 'Seller deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


export default router;
