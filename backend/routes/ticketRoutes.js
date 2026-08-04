import express from "express";
import bcrypt from "bcryptjs";
import { Op } from "sequelize";
import models from "../models/index.js";
const { Ticket, TicketReply, User } = models;
import { sequelize } from "../config/db.js";
import multer from "multer";
import path from "path";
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
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});


async function handler(req, res) {
    try {
        const { id, user_type } = req.user;
        const { status } = req.params;
        const { search, page = "1", per_page = "10", start_date, end_date } = req.query;
        const pageNumber = parseInt(page, 10);
        const pageSize = parseInt(per_page, 10);

        const user = await User.findByPk(id);
        if (!user) return res.status(404).json({ message: "User not found." })

        let whereCondition = user_type === "admin" ? {} : { user_id: id };

        if (status && status === "pending") whereCondition.status = { [Op.or]: ["open", "pending"] };
        else if (status && status === "completed") whereCondition.status = "closed"

        if (search && search.trim() !== "") {
            whereCondition.name = { [Op.like]: `%${search}%` };
        }

        const tickets = await Ticket.findAll({
            where: whereCondition,
            include: { model: User, as: "user", attributes: ["id","name","user_type"] },
            limit: pageSize,
            offset: (pageNumber - 1) * pageSize,
            order: [["id", "DESC"]],
        });
        const total = await Ticket.count({ where: whereCondition });
        res.json({
            data: tickets,
            total,
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
router.get('/', handler);
router.get('/status/:status', handler);

router.post('/', upload.any(), async (req, res) => {

    const t = await sequelize.transaction();
    try {
        const { description, subject, priority } = req.body;
        const user = await User.findByPk(req.user.id);
        if (!user) return res.status(404).json({ error: "User not found" });
        if (!description || !subject || !priority) return res.status(404).json({ error: "Subject, Priority and Description are required." });

        const fileNames = req.files?.map((file) => file.filename) || [];
        const code = await generateOrderCode();
        await Ticket.create({ details: description, subject, priority, files: JSON.stringify(fileNames), code, user_id: user.id }, { transaction: t })

        await t.commit();
        return res.status(201).json({
            message: "Ticket created successfully"
        });

    } catch (error) {
        await t.rollback();
        return res.status(500).json({ error: error.message });
    }
});


// Get user by id
router.get('/:id', async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id);
        if (!user) return res.status(404).json({ error: "User not found" });

        const ticket = await Ticket.findByPk(req.params.id, { include: [{ model: TicketReply, as: "ticketReplies", include: { model: User, as: "user" } }, { model: User, as: "user" }] });
        if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
        if ((user.user_type === "customer" || user.user_type === "seller") && user.id !== ticket.user_id) return res.status(404).json({ error: "Ticket not found" });
        res.json(ticket);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update user
router.put('/:id', upload.array('logoFiles'), async (req, res) => {
    // return res.status(500).json(req.files)
    console.log("Files:", req.files); // Should show uploaded files
    console.log("Body:", req.body);

    const t = await sequelize.transaction();
    try {
        const { reply, status } = req.body;
        const user = await User.findByPk(req.user.id);
        if (!user) return res.status(404).json({ error: "User not found" });

        // if (!reply && req?.files?.length === 0) return res.status(404).json({ error: "Required" });

        const ticket = await Ticket.findByPk(req.params.id);
        if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

        if ((user.user_type === "customer" || user.user_type === "seller") && user.id !== ticket.user_id) return res.status(404).json({ error: "Ticket not found" });

        if (user.user_type !== "seller" && user.user_type !== "customer") {
            await ticket.update({ status }, { transaction: t });
        }

        const fileNames = req.files?.map((file) => file.filename) || [];
        const newReply = await TicketReply.create({ reply, ticket_id: ticket.id, files: JSON.stringify(fileNames), user_id: user.id }, { transaction: t });
        await t.commit();
        const replyWithUser = await TicketReply.findByPk(newReply.id, {
            include: [{ model: User, as: "user" }, { model: Ticket, as: "ticket" }]
        });
        // Get io from app
        const io = req.app.get("io"); // get socket instance
        // Broadcast to all connected clients that a new reply is added
        io.emit("ticketReplyAdded", replyWithUser);
        res.json(replyWithUser);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});




export default router;
