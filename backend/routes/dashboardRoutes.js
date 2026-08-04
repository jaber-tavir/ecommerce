import express from "express";
import { Op, fn, literal, col } from "sequelize";
import models from "../models/index.js";
import { sequelize } from "../config/db.js";
const { Order, User, OrderDetail, Product, Ticket, SellerWithdrawRequest } = models;
const router = express.Router();

router.get("/", async (req, res) => {
    try {
        // ===========================
        // 1. Get seller and admin IDs
        // ===========================
        const [sellers, admins] = await Promise.all([
            User.findAll({
                where: { user_type: "seller", status: "active" },
                attributes: ["id"],
            }),
            User.findAll({
                where: { user_type: "admin", status: "active" },
                attributes: ["id"],
            }),
        ]);

        const sellerIds = sellers.map((s) => s.id);
        const adminIds = admins.map((a) => a.id);

        // ===========================
        // 2. Counts
        // ===========================
        const [
            totalSales,
            totalStores,
            totalProducts,
            totalCustomers,
            totalSellerShopRequest,
            totalSellerWithdrawRequest,
            totalSellerSupportRequest,
            pendingOrder,
            processingOrder,
            cancelledOrder,
            inCourierOrder,
            deliveredOrder,
            returnOrder,
        ] = await Promise.all([
            Order.count({ where: { delivery_status: "delivered" } }),
            User.count({ where: { user_type: "seller", status: "active" } }),
            Product.count({ where: { published: 1, approved: 1 } }),
            User.count({ where: { user_type: "customer", status: "active" } }),
            User.count({ where: { user_type: "seller", status: "pending" } }),
            SellerWithdrawRequest.count({ where: { status: 0 } }),
            Ticket.count({ where: { user_id: sellerIds, status: "pending" } }),
            Order.count({ where: { delivery_status: "pending" } }),
            Order.count({ where: { delivery_status: "processing" } }),
            Order.count({ where: { delivery_status: "cancelled" } }),
            Order.count({ where: { delivery_status: "in_courier" } }),
            Order.count({ where: { delivery_status: "delivered" } }),
            Order.count({ where: { delivery_status: "return" } }),
        ]);

        // ===========================
        // 3. Aggregates using raw SQL
        // ===========================

        // Total seller orders (pending)
        const totalSellerOrderRequest = await sequelize.query(
            `
      SELECT COUNT(DISTINCT od.order_id) AS totalSellerOrderRequest
      FROM order_details od
      JOIN orders o ON o.id = od.order_id
      WHERE o.delivery_status = 'pending'
        AND od.seller_id IN (:sellerIds)
      `,
            { replacements: { sellerIds }, type: sequelize.QueryTypes.SELECT }
        );

        // Total in-house earnings (delivered)
        const totalInHouseEarnings = await sequelize.query(
            `
      SELECT SUM(od.price * od.quantity) AS totalEarnings
      FROM order_details od
      JOIN orders o ON o.id = od.order_id
      WHERE o.delivery_status = 'delivered'
        AND od.seller_id IN (:adminIds)
      `,
            { replacements: { adminIds }, type: sequelize.QueryTypes.SELECT }
        );

        // Total commission (admin orders, delivered)
        const totalCommission = await sequelize.query(
            `
      SELECT SUM(od.commission_calculated) AS totalCommission
      FROM order_details od
      JOIN orders o ON o.id = od.order_id
      WHERE o.delivery_status = 'delivered'
        AND od.seller_id IN (:sellerIds)
      `,
            { replacements: { sellerIds }, type: sequelize.QueryTypes.SELECT }
        );

        // Pending amount (orders table)
        const pendingAmount = await sequelize.query(
            `
      SELECT SUM(grand_total) AS pendingAmount
      FROM orders
      WHERE delivery_status = 'pending'
      `,
            { type: sequelize.QueryTypes.SELECT }
        );

        // ===========================
        // 4. Prepare response
        // ===========================
        res.json({
            summary: {
                totalSales,
                totalStores,
                totalProducts,
                totalCustomers,
            },
            requests: {
                totalSellerShopRequest,
                totalSellerOrderRequest: totalSellerOrderRequest[0]?.totalSellerOrderRequest || 0,
                totalSellerWithdrawRequest, // placeholder
                totalSellerSupportRequest,
            },
            orders: {
                pendingOrder,
                processingOrder,
                cancelledOrder,
                inCourierOrder,
                deliveredOrder,
                returnOrder,
            },
            financials: {
                totalInHouseEarnings: totalInHouseEarnings[0]?.totalEarnings || 0,
                totalCommission: totalCommission[0]?.totalCommission || 0,
                pendingAmount: pendingAmount[0]?.pendingAmount || 0,
            },
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

router.get("/seller", async (req, res) => {
    try {
        const { id } = req.user;
        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        // For seller dashboard, only get data for this seller
        const sellerId = id;

        // ===========================
        // 2. Get counts for this specific seller
        // ===========================
        const [
            totalSales,
            totalProducts,
            activeProducts,
            totalOrders,
        ] = await Promise.all([
            // Total sales (delivered orders for this seller)
            sequelize.query(
                `
                SELECT COUNT(DISTINCT o.id) as count
                FROM orders o
                JOIN order_details od ON o.id = od.order_id
                WHERE o.delivery_status = 'delivered'
                AND od.seller_id = :sellerId
                `,
                {
                    replacements: { sellerId },
                    type: sequelize.QueryTypes.SELECT
                }
            ).then(result => result[0]?.count || 0),

            // Total products for this seller
            Product.count({
                where: {
                    user_id: sellerId
                }
            }),

            // Active products for this seller (published and approved)
            Product.count({
                where: {
                    user_id: sellerId,
                    published: 1,
                    approved: 1
                }
            }),

            // Total orders for this seller (all statuses)
            sequelize.query(
                `
                SELECT COUNT(DISTINCT o.id) as count
                FROM orders o
                JOIN order_details od ON o.id = od.order_id
                WHERE od.seller_id = :sellerId
                `,
                {
                    replacements: { sellerId },
                    type: sequelize.QueryTypes.SELECT
                }
            ).then(result => result[0]?.count || 0),
        ]);

        // ===========================
        // 3. Prepare response with only requested fields
        // ===========================
        res.json({
            success: true,
            totalSales,
            totalProducts,
            activeProducts,
            totalOrders,
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
});



export default router;