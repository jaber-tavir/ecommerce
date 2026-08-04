import express from "express";
import multer from "multer";
import path from "path";
import { fn, col, Op } from "sequelize";
import models from "../models/index.js";
import { sequelize } from "../config/db.js";
const { Review, Product, User, Shop, Order, ReviewReply } = models;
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
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

router.get('/product', async (req, res) => {
    try {

        const { product_name, order_code, page = "1", per_page = "10", search_rating, start_date, end_date, status } = req.query;
        const pageNumber = parseInt(page, 10);
        const pageSize = parseInt(per_page, 10);
        const { id: userId } = req.user;

        const user = await User.findByPk(userId);
        if (!user) return res.status(404).json({ error: "User not found" });
        if (user.user_type !== "admin") return res.status(403).json({ error: "Forbidden: Admins only" });

        // Base condition
        let whereCondition = { product_id: { [Op.not]: null } };

        // Date filter
        if (start_date || end_date) {
            whereCondition.created_at = {};
            if (start_date) whereCondition.created_at[Op.gte] = new Date(start_date);
            if (end_date) {
                const end = new Date(end_date);
                end.setHours(23, 59, 59, 999);
                whereCondition.created_at[Op.lte] = end;
            }
        }

        // Rating filter
        if (search_rating) whereCondition.rating = Number(search_rating);


        let searchCondition = {};
        if (product_name && product_name.trim() !== "") {
            searchCondition["$product.name$"] = { [Op.like]: `%${product_name.trim()}%` };
        }

        // Search by order code only  
        else if (order_code && order_code.trim() !== "") {
            searchCondition["$order.code$"] = { [Op.like]: `%${order_code.trim()}%` };
        }

        // Base include
        const baseInclude = [
            {
                model: Product,
                as: "product",
                attributes: ["id", "name", "thumbnail_img"]
            },
            {
                model: Order,
                as: "order"
            },
            {
                model: ReviewReply,
                as: "replies",
                required: false // Always use LEFT JOIN by default
            }
        ];

        // Handle status filter with subquery approach
        if (status == 1) {
            // Reviews with replies
            const reviewIdsWithReplies = await ReviewReply.findAll({
                attributes: ['review_id'],
                group: ['review_id']
            });

            const replyIds = reviewIdsWithReplies.map(reply => reply.review_id);
            whereCondition.id = { [Op.in]: replyIds };

        } else if (status == 2) {
            // Reviews without replies
            const reviewIdsWithReplies = await ReviewReply.findAll({
                attributes: ['review_id'],
                group: ['review_id']
            });

            const replyIds = reviewIdsWithReplies.map(reply => reply.review_id);
            whereCondition.id = { [Op.notIn]: replyIds };
        }

        const values = await Review.findAll({
            where: { ...whereCondition, ...searchCondition },
            include: baseInclude,
            limit: pageSize,
            offset: (pageNumber - 1) * pageSize,
            order: [["id", "DESC"]],
        });

        const total = await Review.count({
            where: { ...whereCondition, ...searchCondition },
            include: baseInclude,
            distinct: true,
            col: "id"
        });

        res.json({ data: values, total });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.get('/product/:status', async (req, res) => {
    try {
        const { search, page = "1", per_page = "10" } = req.query;
        const { status } = req.params;
        const pageNumber = parseInt(page, 10);
        const pageSize = parseInt(per_page, 10);
        const { id: userId } = req.user;
        const user = await User.findByPk(userId);
        if (!user) return res.status(404).json({ error: "User not found" });


        // Base condition: product_id is NULL
        let whereCondition = {
            product_id: { [Op.not]: null },
        };
        if (status) {
            if (status === "active") {
                whereCondition.status = 1;
            } else if (status === "pending") {
                whereCondition.status = 0;
            }
        }
        // Build search condition
        let searchCondition = {};
        if (search && search.trim() !== "") {
            searchCondition = {
                [Op.or]: [
                    { custom_reviewer_name: { [Op.like]: `%${search}%` } },
                    { "$product.name$": { [Op.like]: `%${search}%` } },
                ],
            };
        }

        const values = await Review.findAll({
            where: {
                ...whereCondition,
                ...searchCondition,
            },
            include: [
                {
                    model: Product,
                    as: "product",
                    attributes: ["id", "name", "user_id", "thumbnail_img"], // include product name
                    where: { user_id: userId, approved: 1 },
                },
            ],
            limit: pageSize,
            offset: (pageNumber - 1) * pageSize,
            order: [["id", "DESC"]],
        });

        const total = await Review.count({
            where: {
                ...whereCondition,
                ...searchCondition,
            },
            include: [
                {
                    model: Product,
                    as: "product",
                    where: { user_id: userId, approved: 1 },
                },
            ],
        });

        res.json({
            data: values,
            total
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/customer', async (req, res) => {
    try {
        const { search, page = "1", per_page = "10" } = req.query;
        const pageNumber = parseInt(page, 10);
        const pageSize = parseInt(per_page, 10);

        // Base condition: product_id is NULL
        let whereCondition = {
            user_id: { [Op.ne]: null },
        };

        // Build search condition
        let searchCondition = {};
        if (search && search.trim() !== "") {
            searchCondition = {
                [Op.or]: [
                    { custom_reviewer_name: { [Op.like]: `%${search}%` } },
                    { "$user.name$": { [Op.like]: `%${search}%` } },
                    { rating: { [Op.like]: `%${search}%` } },
                ],
            };
        }

        const values = await Review.findAll({
            where: {
                ...whereCondition,
                ...searchCondition,
            },
            include: [
                {
                    model: User,
                    as: "customer",
                    where: { user_type: "customer" },
                },
            ],
            limit: pageSize,
            offset: (pageNumber - 1) * pageSize,
            order: [["id", "DESC"]],
        });

        const total = await Review.count({
            where: {
                ...whereCondition,
                ...searchCondition,
            },
            include: [
                {
                    model: User,
                    as: "customer",
                    where: { user_type: "customer" },
                },
            ],
        });

        res.json({
            data: values,
            total
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/seller', async (req, res) => {
    try {
        const { search, page = "1", per_page = "10" } = req.query;
        const pageNumber = parseInt(page, 10);
        const pageSize = parseInt(per_page, 10);

        // Base condition: product_id is NULL
        let whereCondition = {
            product_id: { [Op.is]: null },
        };

        // Build search condition
        let searchCondition = {};
        if (search && search.trim() !== "") {
            searchCondition = {
                [Op.or]: [
                    { custom_reviewer_name: { [Op.like]: `%${search}%` } },
                    { "$seller.name$": { [Op.like]: `%${search}%` } },
                    { rating: { [Op.like]: `%${search}%` } },
                ],
            };
        }

        const values = await Review.findAll({
            where: {
                ...whereCondition,
                ...searchCondition,
            },
            include: [
                {
                    model: User,
                    as: "seller",
                    include: { model: Shop, as: "shop" }
                    // attributes: ["id", "name"], // include product name
                },
            ],
            limit: pageSize,
            offset: (pageNumber - 1) * pageSize,
            order: [["id", "DESC"]],
        });

        const total = await Review.count({
            where: {
                ...whereCondition,
                ...searchCondition,
            },
            include: [
                {
                    model: User,
                    as: "seller",
                },
            ],
        });

        res.json({
            data: values,
            total
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/seller/:status', async (req, res) => {
    try {
        const { search, page = "1", per_page = "10" } = req.query;
        const { status } = req.params;
        const pageNumber = parseInt(page, 10);
        const pageSize = parseInt(per_page, 10);
        const { id: userId } = req.user;
        const user = await User.findByPk(userId);
        if (!user) return res.status(404).json({ error: "User not found" });

        // Base condition: product_id is NULL
        let whereCondition = {
            product_id: { [Op.is]: null },
        };

        if (status) {
            if (status === "active") {
                whereCondition.status = 1;
            } else if (status === "pending") {
                whereCondition.status = 0;
            }
        }

        // Build search condition
        let searchCondition = {};
        if (search && search.trim() !== "") {
            searchCondition = {
                [Op.or]: [
                    { custom_reviewer_name: { [Op.like]: `%${search}%` } },
                    { "$seller.name$": { [Op.like]: `%${search}%` } },
                ],
            };
        }

        const values = await Review.findAll({
            where: {
                ...whereCondition,
                ...searchCondition,
            },
            include: [
                {
                    model: User,
                    as: "seller",
                    // attributes: ["id", "name"], // include product name
                    where: { id: userId },
                },
            ],
            limit: pageSize,
            offset: (pageNumber - 1) * pageSize,
            order: [["id", "DESC"]],
        });

        const total = await Review.count({
            where: {
                ...whereCondition,
                ...searchCondition,
            },
            include: [
                {
                    model: User,
                    as: "seller",
                    where: { id: userId },
                },
            ],
        });

        res.json({
            data: values,
            total
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const data = await Review.findByPk(req.params.id, {
            include: [
                {
                    model: User,
                    as: "seller",
                },
                {
                    model: Product,
                    as: "product",
                },
            ],
        });
        if (!data) return res.status(404).json({ error: 'Review not found' });
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.post('/', upload.any(), async (req, res) => {

    const t = await sequelize.transaction(); // start transaction
    try {
        const {
            type = 'real',
            product_id,
            user_id,
            seller_id,
            custom_reviewer_name,
            rating = 1,
            comment,
            created_at_is_custom = false,
            custom_date
        } = req.body;

        const { id: userId } = req.user;
        let status = 0;
        const user = await User.findByPk(userId);
        if (!user) {
            await t.rollback();
            return res.status(404).json({ error: "User not found" });
        }
        if (user.user_type === "admin") {
            status = 1;
        }

        // const photos = req.files?.[0]?.filename || null;
        // const custom_reviewer_image = req.files?.[0]?.filename || null;

        const photos = req.files?.find(f => f.fieldname === "photos")?.filename || null;
        const custom_reviewer_image = req.files?.find(f => f.fieldname === "custom_reviewer_image")?.filename || null;



        let reviewCreatedAt = new Date(); // default NOW()
        if (custom_date) {
            reviewCreatedAt = new Date(custom_date);
        }
        const finalRating = rating === '' ? 1 : Number(rating);

        const reviewData = {
            type,
            product_id,
            user_id,
            seller_id,
            custom_reviewer_name: custom_reviewer_name || user.name,
            rating: finalRating,
            comment,
            created_at_is_custom,
            photos,
            custom_reviewer_image,
            status,
            created_at: reviewCreatedAt
        };

        // 1️⃣ Create review inside transaction
        const data = await Review.create(reviewData, { transaction: t });

        if (product_id && status === 1) {
            // Calculate average rating directly in DB
            const avgResult = await Review.findOne({
                where: { product_id, status: 1 },
                attributes: [[fn('AVG', col('rating')), 'avgRating']],
                transaction: t,
            });

            // Update product
            await Product.update(
                { rating: parseFloat(avgResult.get('avgRating')) },
                { where: { id: product_id }, transaction: t }
            );
        }


        if (seller_id && status === 1) {
            // Calculate average rating directly in DB
            const stats = await Review.findOne({
                where: { seller_id, status: 1 },
                attributes: [
                    [fn('AVG', col('rating')), 'avgRating'],
                    [fn('COUNT', col('id')), 'numOfReviews']
                ],
                transaction: t,
            });

            const avgRating = parseFloat(stats.get('avgRating')) || 0;
            const numOfReviews = parseInt(stats.get('numOfReviews')) || 0;

            // Update product
            await Shop.update(
                { rating: avgRating, num_of_reviews: numOfReviews },
                { where: { user_id: seller_id }, transaction: t }
            );
        }

        // Commit transaction
        await t.commit();

        res.status(201).json(data);
    } catch (err) {
        // Rollback if anything fails
        await t.rollback();
        res.status(400).json({ error: err.message });
    }
});


router.put('/:id', upload.any(), async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id: userId } = req.user;

        // 1️⃣ Check if user is admin
        const user = await User.findByPk(userId);
        if (!user) {
            await t.rollback();
            return res.status(404).json({ error: "User not found" });
        }
        if (user.user_type !== "admin") {
            await t.rollback();
            return res.status(403).json({ error: "Forbidden: Admins only" });
        }

        // 2️⃣ Find the review
        const reviewId = req.params.id;
        const review = await Review.findByPk(reviewId, { transaction: t });
        if (!review) {
            await t.rollback();
            return res.status(404).json({ error: "Review not found" });
        }

        // 3️⃣ Update review fields
        const {
            type,
            product_id,
            seller_id,
            custom_reviewer_name,
            rating,
            comment,
            created_at_is_custom,
            custom_date
        } = req.body;


        const photos = req.files?.find(f => f.fieldname === "photos")?.filename || review.photos;
        const custom_reviewer_image = req.files?.find(f => f.fieldname === "custom_reviewer_image")?.filename || review.custom_reviewer_image;
        let reviewCreatedAt = review.created_at;
        if (custom_date) {
            reviewCreatedAt = new Date(custom_date);
        }

        const updatedData = {
            type: type ?? review.type,
            product_id: product_id ?? review.product_id,
            seller_id: seller_id ?? review.seller_id,
            custom_reviewer_name: custom_reviewer_name ?? review.custom_reviewer_name,
            rating: rating ?? review.rating,
            comment: comment ?? review.comment,
            created_at_is_custom: created_at_is_custom ?? review.created_at_is_custom,
            photos,
            custom_reviewer_image,
            // created_at: reviewCreatedAt
        };

        // Apply updatedData
        review.set(updatedData);


        if (custom_date) {
            review.setDataValue("created_at", reviewCreatedAt);
        }

        // Save changes
        await review.save({ transaction: t, silent: true });

        // await review.update(updatedData, { transaction: t });

        // 4️⃣ Update product rating if review is approved
        if (review.status === 1 && updatedData.product_id) {
            const avgResult = await Review.findOne({
                where: { product_id: updatedData.product_id, status: 1 },
                attributes: [[fn('AVG', col('rating')), 'avgRating']],
                transaction: t,
            });

            await Product.update(
                { rating: parseFloat(avgResult.get('avgRating')) || 0 },
                { where: { id: updatedData.product_id }, transaction: t }
            );
        }

        // 5️⃣ Update seller rating & num_of_reviews if review is approved
        if (review.status === 1 && updatedData.seller_id) {
            const stats = await Review.findOne({
                where: { seller_id: updatedData.seller_id, status: 1 },
                attributes: [
                    [fn('AVG', col('rating')), 'avgRating'],
                    [fn('COUNT', col('id')), 'numOfReviews']
                ],
                transaction: t,
            });

            await Shop.update(
                {
                    rating: parseFloat(stats.get('avgRating')) || 0,
                    num_of_reviews: parseInt(stats.get('numOfReviews')) || 0
                },
                { where: { user_id: updatedData.seller_id }, transaction: t }
            );
        }

        await t.commit();
        res.json({ message: 'Review updated successfully', data: review });

    } catch (err) {
        await t.rollback();
        res.status(400).json({ error: err.message });
    }
});


router.patch('/:id/status', async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id: userId } = req.user;
        const { status } = req.body; // expected 0 or 1

        // 1️⃣ Check if user is admin
        const user = await User.findByPk(userId);
        if (!user) {
            await t.rollback();
            return res.status(404).json({ error: "User not found" });
        }
        if (user.user_type !== "admin") {
            await t.rollback();
            return res.status(403).json({ error: "Forbidden: Admins only" });
        }

        // 2️⃣ Find review
        const review = await Review.findByPk(req.params.id, { transaction: t });
        if (!review) {
            await t.rollback();
            return res.status(404).json({ error: "Review not found" });
        }

        // 3️⃣ Update review status
        await review.update({ status }, { transaction: t });

        // 4️⃣ Update product rating if product exists
        if (review.product_id) {
            const avgResult = await Review.findOne({
                where: { product_id: review.product_id, status: 1 },
                attributes: [[fn('AVG', col('rating')), 'avgRating']],
                transaction: t,
            });

            await Product.update(
                { rating: parseFloat(avgResult.get('avgRating')) || 0 },
                { where: { id: review.product_id }, transaction: t }
            );
        }

        // 5️⃣ Update seller rating & num_of_reviews if seller exists
        if (review.seller_id) {
            const stats = await Review.findOne({
                where: { seller_id: review.seller_id, status: 1 },
                attributes: [
                    [fn('AVG', col('rating')), 'avgRating'],
                    [fn('COUNT', col('id')), 'numOfReviews']
                ],
                transaction: t,
            });

            await Shop.update(
                {
                    rating: parseFloat(stats.get('avgRating')) || 0,
                    num_of_reviews: parseInt(stats.get('numOfReviews')) || 0
                },
                { where: { user_id: review.seller_id }, transaction: t }
            );
        }

        await t.commit();
        res.json({ message: "Review status updated successfully", data: review });

    } catch (err) {
        await t.rollback();
        res.status(500).json({ error: err.message });
    }
});

router.delete('/:id', async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id: userId } = req.user;
        const user = await User.findByPk(userId);
        if (!user) {
            await t.rollback();
            return res.status(404).json({ error: "User not found" });
        }
        if (user.user_type !== "admin") {
            await t.rollback();
            return res.status(403).json({ error: "Forbidden: Admins only" });
        }
        const review = await Review.findByPk(req.params.id, { transaction: t });
        if (!review) {
            await t.rollback();
            return res.status(404).json({ error: 'Review not found' });
        }

        const { product_id, seller_id, status } = review;

        // Delete the review
        await review.destroy({ transaction: t });

        // Update product rating if applicable
        if (product_id && status === 1) {
            const productStats = await Review.findOne({
                where: { product_id, status: 1 },
                attributes: [
                    [fn('AVG', col('rating')), 'avgRating']
                ],
                transaction: t,
            });

            const avgProductRating = parseFloat(productStats.get('avgRating')) || 0;
            await Product.update(
                { rating: avgProductRating },
                { where: { id: product_id }, transaction: t }
            );
        }

        // Update seller rating and num_of_reviews if applicable
        if (seller_id && status === 1) {
            const sellerStats = await Review.findOne({
                where: { seller_id, status: 1 },
                attributes: [
                    [fn('AVG', col('rating')), 'avgRating'],
                    [fn('COUNT', col('id')), 'numOfReviews']
                ],
                transaction: t,
            });

            const avgSellerRating = parseFloat(sellerStats.get('avgRating')) || 0;
            const numOfReviews = parseInt(sellerStats.get('numOfReviews')) || 0;

            await Shop.update(
                { rating: avgSellerRating, num_of_reviews: numOfReviews },
                { where: { user_id: seller_id }, transaction: t }
            );
        }

        await t.commit();
        res.json({ message: 'Review deleted and related ratings updated' });

    } catch (err) {
        await t.rollback();
        res.status(500).json({ error: err.message });
    }
});


export default router;
