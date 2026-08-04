import express from "express";
import { Op, fn, literal, col } from "sequelize";
import models from "../models/index.js";
import { sequelize } from "../config/db.js";
const { SellerWithdrawRequest, User, BankDetail, Payment } = models;
const router = express.Router();
import multer from "multer";
const upload = multer();


router.get("/", async (req, res) => {
    try {
        const { id, user_type } = req.user;
        const { search, page = "1", per_page = "10", start_date, end_date } = req.query;
        const pageNumber = parseInt(page, 10);
        const pageSize = parseInt(per_page, 10);

        const user = await User.findByPk(id);
        if (!user) return res.status(404).json({ message: "User not found." });

        let totalEarnings = 0;
        let grandTotal = 0;
        let whereCondition = user_type === "admin" ? { status: 0 } : { status: 0, user_id: id };

        if (start_date || end_date) {
            whereCondition.created_at = {};
            if (start_date) whereCondition.created_at[Op.gte] = new Date(start_date);
            if (end_date) {
                const end = new Date(end_date);
                end.setHours(23, 59, 59, 999);
                whereCondition.created_at[Op.lte] = end;
            }
        }
        if (search) {
            whereCondition[Op.or] = [
                { '$user.name$': { [Op.like]: `%${search}%` } },
                { '$user.email$': { [Op.like]: `%${search}%` } },
                { '$user.phone$': { [Op.like]: `%${search}%` } },
            ];
        }

        if (user_type === 'seller') {

            totalEarnings = await sequelize.query(
                `
                SELECT SUM((od.price * od.quantity) - od.commission_calculated) AS totalEarnings
                FROM order_details od
                JOIN orders o ON o.id = od.order_id
                WHERE o.delivery_status = 'delivered'
                    AND od.seller_id IN (:id)
                `,
                { replacements: { id }, type: sequelize.QueryTypes.SELECT }
            );

            const totalWithdrawn = await SellerWithdrawRequest.sum("amount", {
                where: { user_id: id, status: 1 },
            });

            grandTotal = (totalEarnings[0]?.totalEarnings || 0) - totalWithdrawn;

        }

        const bank_details = await BankDetail.findOne({ where: { user_id: id, set_primary: 1 } });

        const { rows: data, count: total } = await SellerWithdrawRequest.findAndCountAll({
            where: whereCondition,
            limit: pageSize,
            include: { model: User, as: "user" },
            offset: (pageNumber - 1) * pageSize,
            order: [["id", "DESC"]],
        });
        res.json({
            data,
            total,
            grandTotal,
            bank_details
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

router.get("/paid", async (req, res) => {
    try {
        const { id,user_type } = req.user;
        const { search, page = "1", per_page = "10", start_date, end_date } = req.query;
        const pageNumber = parseInt(page, 10);
        const pageSize = parseInt(per_page, 10);

        const user = await User.findByPk(id);
        if (!user) return res.status(404).json({ message: "User not found." });

        let whereCondition = user_type === "admin" ? { status: 1 } : { status: 1, user_id: id };

        if (search && user_type === "admin") {
            whereCondition[Op.or] = [
                { '$user.name$': { [Op.like]: `%${search}%` } },
                { '$user.email$': { [Op.like]: `%${search}%` } },
                { '$user.phone$': { [Op.like]: `%${search}%` } },
            ];
        }

        if (start_date || end_date) {
            whereCondition.created_at = {};
            if (start_date) whereCondition.created_at[Op.gte] = new Date(start_date);
            if (end_date) {
                const end = new Date(end_date);
                end.setHours(23, 59, 59, 999);
                whereCondition.created_at[Op.lte] = end;
            }
        }

        const { rows: data, count: total } = await SellerWithdrawRequest.findAndCountAll({
            where: whereCondition,
            limit: pageSize,
            include: { model: User, as: "user" },
            offset: (pageNumber - 1) * pageSize,
            order: [["id", "DESC"]],
        });
        res.json({
            data,
            total
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

router.post("/", upload.none(), async (req, res) => {
    try {
        const { amount, note } = req.body;
        const { id } = req.user;

        // Convert to number safely
        const requestedAmount = parseFloat(amount);

        // Validate amount
        if (!requestedAmount || requestedAmount <= 0) {
            return res.status(400).json({ message: "Invalid amount" });
        }

        // Check if user exists
        const user = await User.findByPk(id);
        if (!user) return res.status(404).json({ message: "User not found." });

        // Get total earnings
        const [totalEarningsResult] = await sequelize.query(
            `
      SELECT COALESCE(SUM((od.price * od.quantity) - od.commission_calculated), 0) AS totalEarnings
      FROM order_details od
      JOIN orders o ON o.id = od.order_id
      WHERE o.delivery_status = 'delivered'
        AND od.seller_id = :id
      `,
            { replacements: { id }, type: sequelize.QueryTypes.SELECT }
        );

        // Get total withdrawn
        const totalWithdrawn = await SellerWithdrawRequest.sum("amount", {
            where: { user_id: id, status: 1 },
        });

        // Calculate available amount
        const availableAmount = (totalEarningsResult.totalEarnings || 0) - (totalWithdrawn);


        // Check if requested amount is valid
        if (requestedAmount > availableAmount) {
            return res.status(400).json({
                message: `Requested amount exceeds available balance (${availableAmount.toFixed(2)})`,
            });
        }

        const isExist = await SellerWithdrawRequest.findOne({
            where: { user_id: id, status: 0 },
        });
        if (isExist) {
            return res.status(400).json({
                message: `A request is still being processed. Please try again once it’s completed.`,
            });
        }

        // If valid, you can create a new withdraw request
        const withdraw = await SellerWithdrawRequest.create({
            user_id: id,
            amount,
            message: note,
            status: 0, // pending
        });

        res.json({ message: "Withdraw request submitted successfully", withdraw });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const data = await SellerWithdrawRequest.findByPk(req.params.id, {
            include: [
                {
                    model: User,
                    as: "user",
                },
            ],
        });
        if (!data) return res.status(404).json({ error: 'Data not found' });
        const bank_details = await BankDetail.findOne({ where: { user_id: data.user_id, set_primary: 1 } });
        return res.json({
            data,
            bank_details
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/payment', upload.none(), async (req, res) => {
    const t = await sequelize.transaction();

    try {
        const { id, payment_details, txn_code } = req.body;

        const data = await SellerWithdrawRequest.findByPk(id, { transaction: t });
        if (!data) {
            await t.rollback();
            return res.status(404).json({ error: 'Data not found' });
        }

        const storeData = {
            seller_id: data.user_id,
            amount: data.amount,
            payment_details,
            payment_method: "bank_payment",
            txn_code
        };

        await Payment.create(storeData, { transaction: t });
        await data.update({ status: 1 }, { transaction: t });

        await t.commit();
        return res.json({ message: "Withdraw request approval successfully" });

    } catch (err) {
        await t.rollback();
        return res.status(500).json({ error: err.message });
    }
});

router.get("/payment/information/:id", async (req, res) => {
    try {
        const { id : userId, user_type } = req.user;
        const { id } = req.params;
        const { search, page = "1", per_page = "10", start_date, end_date } = req.query;
        const pageNumber = parseInt(page, 10);
        const pageSize = parseInt(per_page, 10);

        const user = await User.findByPk(userId);
        if (!user) return res.status(404).json({ message: "User not found." });

        const withdrawn = await SellerWithdrawRequest.findByPk(id);
        if (!withdrawn) return res.status(404).json({ error: 'Data not found' });

        let whereCondition = { seller_id: withdrawn?.user_id };

        if (search && user_type === "admin") {
            whereCondition[Op.or] = [
                { '$user.name$': { [Op.like]: `%${search}%` } },
                { '$user.email$': { [Op.like]: `%${search}%` } },
                { '$user.phone$': { [Op.like]: `%${search}%` } },
            ];
        }

        if (start_date || end_date) {
            whereCondition.created_at = {};
            if (start_date) whereCondition.created_at[Op.gte] = new Date(start_date);
            if (end_date) {
                const end = new Date(end_date);
                end.setHours(23, 59, 59, 999);
                whereCondition.created_at[Op.lte] = end;
            }
        }

        const { rows: data, count: total } = await Payment.findAndCountAll({
            where: whereCondition,
            limit: pageSize,
            include: { model: User, as: "user" },
            offset: (pageNumber - 1) * pageSize,
            order: [["id", "DESC"]],
        });
        res.json({
            data,
            total
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});





export default router;