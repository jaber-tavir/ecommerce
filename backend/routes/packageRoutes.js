import express from "express";
import multer from "multer";
import path from "path";
import crypto from "crypto";
import { Op } from "sequelize";
import models from "../models/index.js";
import { sequelize } from "../config/db.js";
const { User, SellerPackagePayment, SellerPackage, SellerPackagePaymentHistory } = models;
import { generateOrderCode } from "../utils/commonHelper.js";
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
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

router.get("/", async (req, res) => {
  try {
    const { id } = req.user;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: "User not found" });
    let whereCondition = {};
    // if (search && search.trim() !== "") {
    //   whereCondition.name = { [Op.like]: `%${search}%` };
    // }
    let packages = await SellerPackage.findAll({
      where: whereCondition,
      order: [["id", "DESC"]],
    });
    return res.json(packages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.get("/seller/assign", async (req, res) => {
  try {
    const { id } = req.user;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: "User not found" });
    let whereCondition = {};

    // Step 1: Get active packages
    let packages = await SellerPackagePayment.findAll({
      where: {
        approval: 1,
        duration: {
          [Op.lt]: new Date() // duration >= NOW()
        }
      },
      attributes: ["user_id"], // only need user_id
    });

    // Step 2: Extract user_ids
    const userIds = packages.map(pkg => pkg.user_id);

    // Step 3: Fetch users with those IDs
    let users = [];
    if (userIds.length > 0) {
      users = await User.findAll({
        where: {
          id: {
            [Op.in]: userIds
          }
        }
      });
    }
    return res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/seller/assign/list", async (req, res) => {
  try {
    const { id } = req.user;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: "User not found" });

    const { search, page = "1", per_page = "10" } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    let whereCondition = {};
    let includeConditions = [
      {
        model: SellerPackage,
        as: "seller_package",
        paranoid: false
      },
      {
        model: User,
        as: "user"
      }
    ];

    // Fix search condition - use Op.or for searching in multiple fields
    if (search && search.trim() !== "") {
      whereCondition = {
        [Op.or]: [
          { '$seller_package.name$': { [Op.like]: `%${search}%` } },
          { '$user.name$': { [Op.like]: `%${search}%` } }
        ]
      };
    }

    let packages = await SellerPackagePayment.findAll({
      where: whereCondition,
      include: includeConditions,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
    });

    // Fix count query - remove limit, offset, and order from count
    let total = await SellerPackagePayment.count({
      where: whereCondition,
      include: includeConditions
    });

    return res.json({
      data: packages,
      total,
      page: pageNumber,
      totalPages: Math.ceil(total / pageSize)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/seller/assign", upload.none(), async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { seller_id, package_id } = req.body;
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    const sellerPackage = await SellerPackage.findByPk(package_id);
    if (!sellerPackage) return res.status(404).json({ error: "Package not found" });
    const newDuration = new Date();
    newDuration.setDate(newDuration.getDate() + sellerPackage?.duration);
    const code = await generateOrderCode();

    const packageData = {
      user_id: seller_id,
      seller_package_id: package_id,
      approval: 1,
      payment_method: "sponsored",
      offline_payment: 1,
      product_upload_limit: sellerPackage?.product_upload_limit || 0,
      commission: sellerPackage?.commission || 0,
      duration: newDuration ? newDuration.toISOString() : new Date().toISOString(),
      transaction_id: code
    };

    // ✅ check if payment already exists for this seller & package
    let existing = await SellerPackagePayment.findOne({
      where: { user_id: seller_id },
      transaction: t
    });

    if (existing) {
      await existing.update(packageData, { transaction: t });
    } else {
      await SellerPackagePayment.create(packageData, { transaction: t });
    }

    await t.commit();
    return res.status(201).json({
      message: "Seller package assign stored successfully"
    });

  } catch (error) {
    await t.rollback();
    return res.status(500).json({ error: error.message });
  }
});

router.get("/seller", async (req, res) => {
  try {
    const { id, user_type } = req.user;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: "User not found" });
    const { search, page = "1", per_page = "10" } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    let whereCondition = {};
    if (search && search.trim() !== "") {
      whereCondition.name = { [Op.like]: `%${search}%` };
    }

    let packages = await SellerPackage.findAll({
      where: whereCondition,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
    });

    let total = await SellerPackage.count({
      where: whereCondition,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
    });
    let packagePayment;
    if (user_type === "seller") {
      packagePayment = await SellerPackagePayment.findOne({
        where: { user_id: req.user.id },
      });
    }

    return res.json({ data: packages, total,packagePayment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/seller", upload.any(), async (req, res) => {
  const t = await sequelize.transaction(); // start transaction
  try {
    const {
      name,
      amount,
      commission,
      product_upload_limit,
      duration,
    } = req.body;
    if (!name) {
      await t.rollback();
      return res.status(401).json({ error: "Name is required" });
    }

    const logo = req.files?.find(f => f.fieldname === "logo")?.filename || null;
    const packageData = {
      name,
      amount: Number(amount),
      commission: Number(commission),
      product_upload_limit: Number(product_upload_limit),
      duration: Number(duration),
      logo
    };
    const data = await SellerPackage.create(packageData, { transaction: t });
    await t.commit();
    res.status(201).json(data);
  } catch (err) {
    await t.rollback();
    res.status(500).json({ error: err.message });
  }
});

router.get('/seller/:id', async (req, res) => {
  try {
    const data = await SellerPackage.findByPk(req.params.id);
    if (!data) return res.status(404).json({ error: 'Seller package not found' });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/seller/:id", upload.any(), async (req, res) => {
  const t = await sequelize.transaction(); // start transaction
  try {
    const packageId = req.params.id;
    const packageInfo = await SellerPackage.findByPk(packageId, { transaction: t });
    if (!packageInfo) {
      await t.rollback();
      return res.status(404).json({ error: "Seller Package not found" });
    }
    const {
      name,
      amount,
      commission,
      product_upload_limit,
      duration,
    } = req.body;
    if (!name) {
      await t.rollback();
      return res.status(401).json({ error: "Name is required" });
    }

    const logo = req.files?.find(f => f.fieldname === "logo")?.filename || packageInfo.logo;
    const packageData = {
      name,
      amount: Number(amount),
      commission: Number(commission),
      product_upload_limit: Number(product_upload_limit),
      duration: Number(duration),
      logo
    };
    const data = await packageInfo.update(packageData, { transaction: t });
    await t.commit();
    res.json({ message: 'Seller package updated successfully', data: data });
  } catch (err) {
    await t.rollback();
    res.status(500).json({ error: err.message });
  }
});

router.delete('/seller/:id', async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id: userId } = req.user;
    const user = await User.findByPk(userId);
    if (!user) {
      await t.rollback();
      return res.status(404).json({ error: "User not found" });
    }

    const data = await SellerPackage.findByPk(req.params.id, { transaction: t });
    if (!data) {
      await t.rollback();
      return res.status(404).json({ error: 'Seller package not found' });
    }

    await data.destroy({ transaction: t });
    await t.commit();
    res.json({ message: 'Seller package deleted successfully' });

  } catch (err) {
    await t.rollback();
    res.status(500).json({ error: err.message });
  }
});

router.post('/seller/payment', upload.none(), async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { package_id } = req.body;
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    const sellerPackage = await SellerPackage.findByPk(package_id);
    if (!sellerPackage || sellerPackage.amount < 0) return res.status(404).json({ error: "Invalid package" });
    const newDuration = new Date();
    newDuration.setDate(newDuration.getDate() + sellerPackage?.duration);
    const code = await generateOrderCode();

    const packageData = {
      user_id: req.user.id,
      seller_package_id: package_id,
      approval: 1,
      payment_method: "self",
      offline_payment: 1,
      product_upload_limit: sellerPackage?.product_upload_limit || 0,
      commission: sellerPackage?.commission || 0,
      duration: newDuration ? newDuration.toISOString() : new Date().toISOString(),
      transaction_id: code
    };

    // ✅ check if payment already exists for this seller & package
    let existing = await SellerPackagePayment.findOne({
      where: { user_id: req.user.id },
      transaction: t
    });

    
    if (existing) {
      await existing.update(packageData, { transaction: t });
    } else {
      await SellerPackagePayment.create(packageData, { transaction: t });
    }
    await SellerPackagePaymentHistory.create(packageData, { transaction: t });

    await t.commit();

    const packagePayment = await SellerPackagePayment.findOne({
        where: { user_id: req.user.id },
      });
    return res.status(201).json({
      message: "Seller package purchase successfully",packagePayment
    });

  } catch (error) {
    await t.rollback();
    return res.status(500).json({ error: error.message });
  }
});

router.get('/seller/payment/history', upload.none(), async (req, res) => {
  try {
    const { id, user_type } = req.user;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: "User not found" });
    const { search, page = "1", per_page = "10" } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    let whereCondition = {user_id: id};
    if (search && search.trim() !== "") {
      whereCondition.name = { [Op.like]: `%${search}%` };
    }

    let packages = await SellerPackagePaymentHistory.findAll({
      where: whereCondition,
      include: [
        {model: User, as: "user"},
        {model: SellerPackage, as: "seller_package", paranoid: false},
      ],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
    });

    let total = await SellerPackagePaymentHistory.count({
      where: whereCondition,
      
    });
    

    return res.json({ data: packages, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


export default router;