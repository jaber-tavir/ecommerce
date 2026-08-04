import express from "express";
import multer from "multer";
import path from "path";
import { Op } from "sequelize";
import models from "../models/index.js";
import FlashDeal from "../models/flash_deal.js";
const { Product, ProductStock, ProductTranslation, User, MainProduct, Item, StockReport, Coupon,Brand,Category } = models;
import { sequelize } from "../config/db.js";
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

router.get('/', async (req, res) => {
    try {
        const { search, page = "1", per_page = "10" } = req.query;
        const pageNumber = parseInt(page, 10);
        const pageSize = parseInt(per_page, 10);
        const whereCondition =
            search && search.trim() !== "" // only filter if search is not empty
                ? {
                    title: {
                        [Op.like]: `%${search}%`,
                    },
                }
                : {}; // no filtering when empty

        const deals = await FlashDeal.findAll({
            where: whereCondition,
            limit: pageSize,
            offset: (pageNumber - 1) * pageSize,
            order: [["id", "ASC"]],
        });

        const total = await FlashDeal.count({ where: whereCondition });

        res.json({
            data: deals,
            total,
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/get-flash-deals', async (req, res) => {
    try {
        const flash_deals = await FlashDeal.findAll();
        res.json(flash_deals);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/get-coupons', async (req, res) => {
    const { search, page = "1", per_page = "10" } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);
    let whereCondition = { status : 1 };
    if (search && search.trim() !== "") {
        whereCondition.type = { [Op.like]: `%${search}%` };
    }
    const coupons = await Coupon.findAll({
        where: whereCondition,
        limit: pageSize,
        offset: (pageNumber - 1) * pageSize,
        order: [["id", "DESC"]]
    });

    const total = await Coupon.count({
        where: whereCondition,
    });

    res.json({
        data: coupons,
        total,
    });
});

router.get('/coupon/:id', async (req, res) => {
    try {
        const data = await Coupon.findOne({where: { id: req.params.id, status : 1 }});
        if (!data) return res.status(404).json({ error: 'Coupon not found' });
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/get-coupon-data', async (req, res) => {
    try {
        const users = await User.findAll({ where: { user_type: "customer"}, attributes: ['id', 'name'] });
        const categories = await Category.findAll({ attributes: ['id', 'name'] });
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

          res.json({ categories, brands, products, users });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/coupon/:id', async (req, res) => {
    try {
        const data = await Coupon.findOne({where: { id: req.params.id, status : 1}});
        if (!data) return res.status(404).json({ error: 'Coupon not found' });
        await data.update({ status : 0, code: `${data.code}%#!&${data.id}` });
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.put('/coupon/:id', upload.none(), async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      type,
      title, 
      code, 
      discount, 
      discount_type, 
      description, 
      start_date, 
      end_date,
      product_ids,
      category_ids,
      brand_ids,
      custome_users
    } = req.body;
    
    // Validate required fields
    if (!type || !title || !code || !discount || !discount_type || !description || !start_date || !end_date) {
      return res.status(400).json({ message: "All required fields are required" });
    }

    // Find the coupon by ID
    const coupon = await Coupon.findOne({ where: { id, status: 1 } });
    if (!coupon) {
      return res.status(404).json({ message: "Coupon not found" });
    }

    // Check if code already exists in other coupons
    const existingCoupon = await Coupon.findOne({ where: { code, id: { [Op.ne]: id } } });
    if (existingCoupon) {
      return res.status(400).json({ message: "Coupon code already exists" });
    }

    // Convert comma-separated strings to JSON arrays
    let productIdsArray = [];
    if (product_ids) {
      productIdsArray = product_ids.split(',').map(id => id.trim()).filter(id => id !== '');
    }

    let categoryIdsArray = [];
    if (category_ids) {
      categoryIdsArray = category_ids.split(',').map(id => id.trim()).filter(id => id !== '');
    }

    let brandIdsArray = [];
    if (brand_ids) {
      brandIdsArray = brand_ids.split(',').map(id => id.trim()).filter(id => id !== '');
    }

    let customeUsersArray = [];
    if (custome_users) {
      customeUsersArray = custome_users.split(',').map(id => id.trim()).filter(id => id !== '');
    }

    // Convert discount and dates
    const discountValue = parseFloat(discount);
    const startTimestamp = start_date ? Math.floor(new Date(start_date).getTime() / 1000) : null;
    const endTimestamp = end_date ? Math.floor(new Date(end_date).getTime() / 1000) : null;

    // Validate discount value
    if (isNaN(discountValue)) {
      return res.status(400).json({ message: "Invalid discount value" });
    }

    // Update coupon
    await coupon.update({
      type: type, // Add type field
      title: title,
      code,
      discount: discountValue,
      discount_type,
      details: description,
      start_date: startTimestamp,
      end_date: endTimestamp,
      product_ids: JSON.stringify(productIdsArray),
      category_ids: JSON.stringify(categoryIdsArray),
      brand_ids: JSON.stringify(brandIdsArray),
      custome_users: JSON.stringify(customeUsersArray),
      user_id: req.user.id
    });

    return res.status(200).json({ 
      message: "Coupon updated successfully", 
      coupon 
    });
  } catch (err) {
    console.error("Coupon update error:", err);
    return res.status(500).json({ 
      message: "Internal server error",
      error: err.message 
    });
  }
});

router.post('/coupon', upload.none(), async (req, res) => {
    try {
        const {
            type,
            title,
            code,
            discount,
            discount_type,
            description,
            start_date,
            end_date,
            product_ids,
            category_ids,
            brand_ids,
            custome_users
        } = req.body;

        // Validate required fields
        if (!type || !title || !code || !discount || !discount_type || !description || !start_date || !end_date) {
            return res.status(400).json({ message: "All required fields are required" });
        }

        const currentUser = await User.findByPk(req.user.id);
        if (!currentUser) {
            return res.status(404).json({ error: "Logged-in user not found" });
        }

        // Convert comma-separated strings to JSON arrays
        let productIdsArray = [];
        if (product_ids) {
            productIdsArray = product_ids.split(',').map(id => id.trim()).filter(id => id !== '');
        }

        let categoryIdsArray = [];
        if (category_ids) {
            categoryIdsArray = category_ids.split(',').map(id => id.trim()).filter(id => id !== '');
        }

        let brandIdsArray = [];
        if (brand_ids) {
            brandIdsArray = brand_ids.split(',').map(id => id.trim()).filter(id => id !== '');
        }

        let customeUsersArray = [];
        if (custome_users) {
            customeUsersArray = custome_users.split(',').map(id => id.trim()).filter(id => id !== '');
        }

        // Convert discount to float and dates to Unix timestamps
        const discountValue = parseFloat(discount);
        const startTimestamp = start_date ? Math.floor(new Date(start_date).getTime() / 1000) : null;
        const endTimestamp = end_date ? Math.floor(new Date(end_date).getTime() / 1000) : null;

        // Validate discount value
        if (isNaN(discountValue)) {
            return res.status(400).json({ message: "Invalid discount value" });
        }

        // Check if coupon code already exists
        const existingCoupon = await Coupon.findOne({ where: { code } });
        if (existingCoupon) {
            return res.status(400).json({ message: "Coupon code already exists" });
        }

        // Create coupon
        const coupon = await Coupon.create({
            type: type,
            title: title,
            code,
            discount: discountValue,
            discount_type,
            details: description,
            start_date: startTimestamp,
            end_date: endTimestamp,
            product_ids: JSON.stringify(productIdsArray),
            category_ids: JSON.stringify(categoryIdsArray),
            brand_ids: JSON.stringify(brandIdsArray),
            custome_users: JSON.stringify(customeUsersArray),
            status: true,
            user_id: req.user.id
        });

        return res.status(201).json({ 
            message: "Coupon created successfully", 
            coupon 
        });
    } catch (err) {
        console.error("Coupon creation error:", err);
        return res.status(500).json({ 
            message: "Internal server error",
            error: err.message 
        });
    }
});

// router.post('/coupon', upload.none(), async (req, res) => {
//     // return res.json(req.body)
//     try {
//         const {
//             type,
//             title,
//             code,
//             discount,
//             discount_type,
//             description,
//             start_date,
//             end_date,
//         } = req.body;

//         // Validate required fields
//         if (!type || !title || !code || !discount || !discount_type || !description || !start_date || !end_date) {
//             return res.status(400).json({ message: "All fields are required" });
//         }

//         const currentUser = await User.findByPk(req.user.id);
//         if (!currentUser) {
//             await t.rollback();
//             return res.status(404).json({ error: "Logged-in user not found" });
//         }

//         // Convert discount to float and dates to Unix timestamps
//         const discountValue = parseFloat(discount);
//         const startTimestamp = start_date ? Math.floor(new Date(start_date).getTime() / 1000) : null;
//         const endTimestamp = end_date ? Math.floor(new Date(end_date).getTime() / 1000) : null;

//         const existingCoupon = await Coupon.findOne({ where: { code } });
//         if (existingCoupon) {
//             return res.status(400).json({ message: "Coupon code already exists" });
//         }

//         // Create coupon
//         const coupon = await Coupon.create({
//             type: type,
//             title: title,
//             code,
//             discount: discountValue,
//             discount_type,
//             details: description,
//             start_date: startTimestamp,
//             end_date: endTimestamp,
//             status: true,
//             user_id: req.user.id
//         });

//         return res.status(201).json({ message: "Coupon created", coupon });
//     } catch (err) {
//         console.error(err);
//         return res.status(500).json({ message: err.message });
//     }
// });

router.get('/get-deals', async (req, res) => {
    const { search, page = "1", per_page = "10" } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);
    let whereCondition = { todays_deal: 1 };
    if (search && search.trim() !== "") {
        whereCondition.name = { [Op.like]: `%${search}%` };
    }


    const deals = await MainProduct.findAll({
        include: [
            {
                model: Product,
                as: "product",
                where: whereCondition,
                required: true, // ensures only MainProducts with matching Product are returned
                include: [
                    { model: ProductTranslation, as: "translations" },
                    { model: User, as: "user" },
                ],
            },
            {
                model: Item,
                as: "items",
                include: [
                    { model: ProductStock, as: "stock" },
                    { model: StockReport, as: "stockReports" },
                ],
            },
        ],
        limit: pageSize,
        offset: (pageNumber - 1) * pageSize,
        order: [["id", "DESC"]],
    });


    // const deals = await Product.findAll({
    //     where: whereCondition,
    //     limit: pageSize,
    //     offset: (pageNumber - 1) * pageSize,
    //     order: [["id", "DESC"]],
    //     include: [
    //         // { model: ProductStock, as: "stocks" },
    //         { model: ProductTranslation, as: "translations" },
    //         { model: User, as: "user" },
    //     ]
    // });

    const total = await MainProduct.count({
        include: [
            {
                model: Product,
                as: "product",
                where: whereCondition,
                required: true, // ensures only MainProducts with matching Product are returned
                include: [
                    { model: ProductTranslation, as: "translations" },
                    { model: User, as: "user" },
                ],
            },
            {
                model: Item,
                as: "items",
                include: [
                    { model: ProductStock, as: "stock" },
                    { model: StockReport, as: "stockReports" },
                ],
            },
        ]
    });

    res.json({
        data: deals,
        total,
    });
});

router.get('/get-feature-deals', async (req, res) => {
    const { search, page = "1", per_page = "10" } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);
    let whereCondition = { featured: 1 };
    if (search && search.trim() !== "") {
        whereCondition.name = { [Op.like]: `%${search}%` };
    }


    const deals = await Product.findAll({
        where: whereCondition,
        limit: pageSize,
        offset: (pageNumber - 1) * pageSize,
        order: [["id", "DESC"]],
        include: [
            { model: ProductStock, as: "stocks" },
            { model: ProductTranslation, as: "translations" },
            { model: User, as: "user" },
        ]
    });

    const total = await Product.count({ where: whereCondition });

    res.json({
        data: deals,
        total,
    });
});

router.post('/', upload.fields([
    { name: "banner", maxCount: 1 },
]), async (req, res) => {
    try {
        const title = req.body.title;
        let slug = title.toLowerCase().replace(/\s+/g, '-');

        // Check if the slug already exists
        let existing = await FlashDeal.findOne({ where: { slug } });
        let counter = 1;

        while (existing) {
            slug = `${title.toLowerCase().replace(/\s+/g, '-')}-${counter}`;
            existing = await FlashDeal.findOne({ where: { slug } });
            counter++;
        }

        const data = await FlashDeal.create({
            ...req.body,
            banner: req.files?.banner?.[0]?.filename || null,
            slug
        });

        res.status(201).json(data);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const data = await FlashDeal.findByPk(req.params.id);
        if (!data) return res.status(404).json({ error: 'Flash Deal not found' });
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id', upload.fields([
    { name: "banner", maxCount: 1 },
]), async (req, res) => {
    try {

        const deal = await FlashDeal.findByPk(req.params.id);
        if (!deal) return res.status(404).json({ error: "Flash Deal not found" });

        const updatedData = { ...req.body };
        if (req.files) {
            updatedData.banner = req.files?.banner?.[0]?.filename || null;
        } else if (req.body.bannerValues) {
            updatedData.banner = deal.banner;
        }
        await deal.update(updatedData,);
        res.status(200).json(deal);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const data = await FlashDeal.findByPk(req.params.id);
        if (!data) return res.status(404).json({ error: 'Flash Deal not found' });
        await data.destroy();
        res.json({ message: 'Flash Deal deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post("/store", upload.none(), async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { type, product_id, status } = req.body; // product_id should be an array
        if (!Array.isArray(product_id) || product_id.length === 0) {
            return res.status(400).json({ error: "product_id must be a non-empty array" });
        }
        const finalStatus = status !== undefined ? Number(status) : 1;

        // Define the field to update based on type
        let fieldToUpdate;

        switch (type) {
            case "todays_deal":
                fieldToUpdate = "todays_deal";
                break;
            case "featured":
                fieldToUpdate = "featured";
                break;
            case "stock_clearance":
                fieldToUpdate = "stock_clearance";
                break;
            default:
                return res.status(400).json({ error: "Invalid type" });
        }

        // Update all products in the array
        await Product.update(
            { [fieldToUpdate]: finalStatus },  // set the field to 1
            {
                where: { id: product_id },
                transaction: t
            }
        );
        await t.commit();
        res.json({ success: true, message: `Products updated for ${type}` });
    } catch (err) {
        await t.rollback();
        res.status(500).json({ error: err.message });
    }
});


export default router;
