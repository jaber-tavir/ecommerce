import express from "express";
import { Op } from "sequelize";
import models from "../models/index.js";
import { sequelize } from "../config/db.js";
const { Role, Permission, RolePermission, User } = models;
const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const { search, page = "1", per_page = "10", start_date, end_date } = req.query;
        const pageNumber = parseInt(page, 10);
        const pageSize = parseInt(per_page, 10);
        let whereCondition = {
            id: {
                [Op.ne]: 1, // "not equal to 1"
            },
        };

        if (search && search.trim() !== "") {
            whereCondition.name = { [Op.like]: `%${search}%` };
        }

        if (start_date && end_date) {
            whereCondition.created_at = {
                [Op.between]: [start_date, end_date],
            };
        }

        const { count, rows } = await Role.findAndCountAll({
            where: whereCondition,
            limit: pageSize,
            offset: (pageNumber - 1) * pageSize,
            order: [["id", "DESC"]],
        });

        res.json({
            data: rows,
            total: count,
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.get('/get/permission', async (req, res) => {
    try {
        const permission = await Permission.findAll();
        res.json(permission);
    } catch (error) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(404).json({ message: "Role not found" });
        }
        const role = await Role.findByPk(id, {
            include: [{
                model: RolePermission,
                as: "roles"
            }]
        });

        if (!role) {
            return res.status(404).json({ message: "Role not found" });
        }

        return res.json(role);

    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
});

router.post("/store", async (req, res) => {
    const t = await sequelize.transaction();

    try {
        const { role_name, permissions } = req.body;

        if (!role_name) {
            return res.status(400).json({ message: "Role name is required" });
        }


        const existingRole = await Role.findOne({
            where: sequelize.where(
                sequelize.fn("LOWER", sequelize.col("name")),
                role_name.toLowerCase()
            )
        });

        if (existingRole) {
            return res.status(400).json({
                message: "Role name already exists"
            });
        }

        const role = await Role.create(
            { name: role_name },
            { transaction: t }
        );


        if (permissions && permissions.length > 0) {
            const rolePermissionsData = permissions.map((permission_id) => ({
                role_id: role.id,
                permission_id: permission_id
            }));

            await RolePermission.bulkCreate(rolePermissionsData, {
                transaction: t
            });


        }
        await t.commit();
        return res.status(201).json({
            message: "Role created successfully",
            role
        });

    } catch (error) {
        await t.rollback();
        return res.status(500).json({
            error: error.message
        });
    }
});

router.put("/:id", async (req, res) => {
    const t = await sequelize.transaction();

    try {
        const { id } = req.params;
        const { role_name, permissions } = req.body;

        if (!role_name) {
            return res.status(400).json({ message: "Role name is required" });
        }

        const role = await Role.findByPk(id);
        if (!role) {
            return res.status(404).json({ message: "Role not found" });
        }

        const existingRole = await Role.findOne({
            where: {
                [Op.and]: [
                    sequelize.where(
                        sequelize.fn("LOWER", sequelize.col("name")),
                        role_name.toLowerCase()
                    ),
                    { id: { [Op.ne]: id } } // exclude current role
                ]
            }
        });

        if (existingRole) {
            return res.status(400).json({ message: "Role name already exists" });
        }

        role.name = role_name;
        await role.save({ transaction: t });

        if (permissions && Array.isArray(permissions)) {
            await RolePermission.destroy({
                where: { role_id: id },
                transaction: t
            });

            const rolePermissionsData = permissions.map(permission_id => ({
                role_id: id,
                permission_id
            }));

            await RolePermission.bulkCreate(rolePermissionsData, { transaction: t });
        }

        await t.commit();

        return res.json({ message: "Role updated successfully", role });

    } catch (error) {
        await t.rollback();
        return res.status(500).json({ error: error.message });
    }
});

router.delete("/delete/:id", async (req, res) => {
    const t = await sequelize.transaction();

    try {
        const { id } = req.params;
        const role = await Role.findByPk(id);

        if (!role) {
            return res.status(404).json({
                message: "Role not found"
            });
        }

        const userExists = await User.findOne({
            where: { role_id: id }
        });

        if (userExists) {
            await t.rollback();
            return res.status(400).json({
                message: "Cannot delete role. Users are assigned to this role."
            });
        }

        await RolePermission.destroy({
            where: { role_id: id },
            transaction: t
        });

        await role.destroy({ transaction: t });

        await t.commit();

        return res.json({
            message: "Role deleted successfully"
        });

    } catch (error) {
        await t.rollback();
        return res.status(500).json({
            error: error.message
        });
    }
});


router.get('/get/user', async (req, res) => {
    try {
        const { id } = req.user;
        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({ error: "Employee not found" });
        }
        const role = await Role.findByPk(user?.role_id || 0, {
            include: {
                model: Permission,
                as: "permissions",
                attributes: ["id", "name", "section"],
                through: { attributes: [] }
            }
        });
        res.json({ role, user });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});



export default router;
