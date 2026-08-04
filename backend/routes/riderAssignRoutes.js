import express from "express";
import { Op } from "sequelize";
import { sequelize } from "../config/db.js";
import models from "../models/index.js";

const {
  RiderAssign,
  Rider,
  Order,
  User,
  Warehouse,
  Product,
  OrderDetail,
  City,
  State,
  Country,
  Shop,
  RiderRating
} = models;

const router = express.Router();

const extractUniqueIds = (arr, key) => [
  ...new Set(arr.map((item) => item[key]).filter(Boolean)),
];

/**
 * =====================================
 * POST → Assign Rider to Order
 * =====================================
 */

// Bulk rider assignment for multiple pickup requests
router.post("/update", async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { pickup_request_id, rider_id, seller_id, order_id } = req.body;


    // 1️⃣ Fetch existing assignments
    const existingAssignments = await RiderAssign.findAll({
      where: {
        order_details_id: {
          [Op.like]: `%${pickup_request_id}%`, // ⚠ Make sure this is correct for your DB type
        },
      },
      transaction: t,
    });

    if (!existingAssignments.length) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: "No assignments found for this pickup_request_id",
      });
    }


    for (const assignment of existingAssignments) {
      await assignment.update(
        {
          rider_id: Number(rider_id),
          updated_at: new Date(),
        },
        { transaction: t }
      );
    }

    // 3️⃣ Commit transaction


    const allOrderDetails = await OrderDetail.findAll({
      where: {
        order_id: order_id,
        seller_id: seller_id,
      },
      transaction: t,
    });

    const orderDetailIds = allOrderDetails.map((item) => item.id);


    await OrderDetail.update(
      {
        rider_id: Number(rider_id),
      },
      {
        where: { id: orderDetailIds },
        transaction: t,
      }
    );
    await t.commit();


    // 4️⃣ Return response
    return res.status(200).json({
      success: true,
      message: "Rider Updated successfully",
      data: existingAssignments, // updated records
    });
  } catch (err) {
    await t.rollback();
    console.error("Bulk assign rider error:", err);
    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

router.post("/bulk", async (req, res) => {
  // return res.status(500).json(req.body);
  const t = await sequelize.transaction();
  try {

    const { assignments } = req.body;
    if (!Array.isArray(assignments) || !assignments.length) {
      await t.rollback();
      return res.status(400).json({
        message: "Assignments array is required",
      });
    }
    const requiredKeys = [
      "pickup_request_id",
      "rider_id",
      "order_id",
      "seller_id",
    ];

    if (
      assignments.some((a) =>
        requiredKeys.some((key) => !Number.isInteger(a[key]))
      )
    ) {
      await t.rollback();
      return res.status(400).json({
        message: "Invalid assignment payload",
      });
    }

    const riderIds = extractUniqueIds(assignments, "rider_id");
    const orderIds = extractUniqueIds(assignments, "order_id");

    const [riderCount, orderCount] = await Promise.all([
      Rider.count({ where: { id: riderIds } }),
      Order.count({ where: { id: orderIds } }),
    ]);

    if (riderCount !== riderIds.length) {
      await t.rollback();
      return res.status(404).json({
        message: "One or more riders not found",
      });
    }

    if (orderCount !== orderIds.length) {
      await t.rollback();
      return res.status(404).json({
        message: "One or more orders not found",
      });
    }

    const { id: userId } = req.user;

    const sellerIds = [...new Set(assignments.map((a) => a.seller_id))];
    const orderId = assignments[0].order_id;

    const allOrderDetails = await OrderDetail.findAll({
      where: {
        order_id: orderId,
        seller_id: sellerIds,
      },
      transaction: t,
    });

    const orderDetailsBySeller = allOrderDetails.reduce((acc, item) => {
      if (!acc[item.seller_id]) acc[item.seller_id] = [];
      acc[item.seller_id].push(item);
      return acc;
    }, {});

    for (const assignment of assignments) {
      const { rider_id, seller_id } = assignment;
      const orderDetails = orderDetailsBySeller[seller_id] || [];

      if (!orderDetails.length) {
        throw new Error(`Order details not found for seller ${seller_id}`);
      }

      const orderDetailIds = orderDetails.map((item) => item.id);

      // Create rider assign
      await RiderAssign.create(
        {
          rider_id: Number(rider_id),
          order_details_id: JSON.stringify(orderDetailIds),
          assigned_by: userId,
        },
        { transaction: t }
      );

      // Update order details
      await OrderDetail.update(
        {
          rider_assign_status: 1,
          rider_id: Number(rider_id),
          pickup_status: "rider_assigned",
          rider_assigned_date: new Date(),
        },
        {
          where: { id: orderDetailIds },
          transaction: t,
        }
      );
    }

    await t.commit();

    return res.status(201).json({
      success: true,
      message: `Aassigned successfully`,
      // data: results,
      // totalAssignments: assignments.length,
      // succeeded: results.length,
    });


  } catch (err) {
    await t.rollback();
    console.error("Bulk assign rider error:", err);
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

router.post("/", async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { order_id, rider_id, rider_assign_id } = req.body;
    const { id: userId } = req.user;

    if (!order_id || !rider_id) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: "order_id and rider_id are required",
      });
    }

    // Check order
    const order = await Order.findByPk(order_id, { transaction: t });
    if (!order) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "Order not found",
      });
    }

    // Check rider
    const rider = await Rider.findByPk(rider_id, { transaction: t });
    if (!rider) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "Rider not found",
      });
    }

    let assign;

    /**
     * ==========================
     * UPDATE (Re-assign)
     * ==========================
     */
    if (rider_assign_id) {
      assign = await RiderAssign.findByPk(rider_assign_id, {
        transaction: t,
      });

      if (!assign) {
        await t.rollback();
        return res.status(404).json({
          success: false,
          error: "Rider assignment not found",
        });
      }

      await assign.update(
        {
          rider_id,
          updated_by: userId,
        },
        { transaction: t }
      );

      await t.commit();

      return res.json({
        success: true,
        message: "Rider updated successfully",
        data: assign,
      });
    }

    /**
     * ==========================
     * CREATE (New assign)
     * ==========================
     */
    const existingAssign = await RiderAssign.findOne({
      where: { order_id },
      transaction: t,
    });

    if (existingAssign) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: "This order is already assigned to a rider",
      });
    }

    assign = await RiderAssign.create(
      {
        order_id,
        rider_id,
        assigned_by: userId,
      },
      { transaction: t }
    );

    await t.commit();

    res.status(201).json({
      success: true,
      message: "Rider assigned successfully",
      data: assign,
    });
  } catch (err) {
    await t.rollback();
    console.error("Assign rider error:", err);
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

/**
 * =====================================
 * PUT → Re-Assign Rider
 * =====================================
 */
router.put("/:id", async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { rider_id } = req.body;
    const { id } = req.params;

    if (!rider_id) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: "rider_id is required",
      });
    }

    const assign = await RiderAssign.findByPk(id, { transaction: t });
    if (!assign) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "Assignment not found",
      });
    }

    await assign.update({ rider_id }, { transaction: t });

    await t.commit();

    res.json({
      success: true,
      message: "Rider reassigned successfully",
      data: assign,
    });
  } catch (err) {
    await t.rollback();
    console.error("Reassign error:", err);
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

/**
 * =====================================
 * GET → All Rider Assignments (pagination + search)
 * =====================================
 */
router.get("/", async (req, res) => {
  try {
    const { page = "1", per_page = "10", order_id, rider_id } = req.query;

    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    const whereCondition = {};

    if (order_id) whereCondition.order_id = order_id;
    if (rider_id) whereCondition.rider_id = rider_id;

    const { rows, count } = await RiderAssign.findAndCountAll({
      where: whereCondition,
      include: [
        {
          model: Rider,
          as: "rider",
        },
        {
          model: Order,
          as: "order",
        },
      ],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
    });

    res.json({
      success: true,
      data: rows,
      total: count,
      currentPage: pageNumber,
      totalPages: Math.ceil(count / pageSize),
    });
  } catch (err) {
    console.error("Fetch assignments error:", err);
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

router.put("/:id/update-status", async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { status, notes, quantity } = req.body;

    const { id: userId } = req.user;
    const { id } = req.params;

    // const riderExist = await  Rider.findOne

    const riderExist = await Rider.findOne({
      where: { rider_user_id: userId },
      transaction: t,
    });

    if (!riderExist) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "Rider not found",
      });
    }

    await OrderDetail.update(
      {
        pickup_notes: notes,
        pickup_qty: quantity,
        pickup_status: status,
        received_date: new Date(),
      },
      {
        where: { id },
        transaction: t,
      }
    );

    await t.commit();

    res.json({
      success: true,
      message: "Pickup updated successfully",

    });

  } catch (err) {
    await t.rollback();
    console.error("Fetch assignments error:", err);
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }

});

router.get("/seller/pickup-list", async (req, res) => {

  const t = await sequelize.transaction();
  try {
    const { page = "1", per_page = "10", order_id, assign_status } = req.query;

    const { id: userId } = req.user;

    // const riderExist = await  Rider.findOne

    const userExist = await User.findOne({
      where: { id: userId },
      transaction: t,
    });

    if (!userExist) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    const whereCondition = {};

    whereCondition.pickup_status = assign_status;
    whereCondition.delivery_type = "pickup";
    if (userExist) whereCondition.seller_id = userExist.id;

    const values = await OrderDetail.findAll({
      where: whereCondition,
      include: [
        {
          model: User,
          as: "seller",
        },
        {
          model: Rider,
          as: "rider",
        },

        {
          model: Order,
          as: "order",
        },

        {
          model: RiderRating,
          as: "rider_rating",
        },

        {
          model: Warehouse,
          as: "user_warehouse",
          include: [
            {
              model: Country,
              as: "country",
            },
            { model: State, as: "state" },
            { model: City, as: "city" },
          ],
        },
      ],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
      transaction: t,
    });

    const count = values.length;
    await t.commit();
    res.json({
      success: true,
      data: values,
      total: count,
      currentPage: pageNumber,
      totalPages: Math.ceil(count / pageSize),
    });

  } catch (err) {
    await t.rollback();
    console.error("Fetch assignments error:", err);
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }

});


router.get("/seller/self-delivery-list", async (req, res) => {

  const t = await sequelize.transaction();
  try {
    const { page = "1", per_page = "10", order_id, assign_status, warehouse_id, search, start_date, end_date } = req.query;

    const { id: userId } = req.user;

    // const riderExist = await  Rider.findOne

    const userExist = await User.findOne({
      where: { id: userId },
      transaction: t,
    });

    if (!userExist) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    const whereCondition = {};

    if (search && search.trim() !== "") {
      whereCondition.code = { [Op.like]: `%${code}%` };
    }

    // whereCondition.pickup_status = assign_status;
    whereCondition.delivery_type = "self_delivery";
    if (userExist) whereCondition.seller_id = userExist.id;
    if (warehouse_id) whereCondition.admin_warehouse_id = warehouse_id;

    const values = await OrderDetail.findAll({
      where: whereCondition,
      include: [
        {
          model: User,
          as: "seller",
        },

        {
          model: Rider,
          as: "rider",
        },

        {
          model: Order,
          as: "order",
          include: [
            {
              model: User,
              as: "customer",
            }
          ],
        },

        {
          model: RiderRating,
          as: "rider_rating",
        },

        {
          model: Warehouse,
          as: "user_warehouse",
          include: [
            {
              model: Country,
              as: "country",
            },
            { model: State, as: "state" },
            { model: City, as: "city" },
          ],
        },

        {
          model: Warehouse,
          as: "admin_warehouse",
          include: [
            {
              model: Country,
              as: "country",
            },
            { model: State, as: "state" },
            { model: City, as: "city" },
          ],
        },
      ],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
      transaction: t,
    });

    let whereConditionAdmin = {
      status: 1,
    };

    const admin_warehouses = await Warehouse.findAll({
      where: whereConditionAdmin,
      include: [
        {
          model: Country,
          as: "country",
        },
        {
          model: State,
          as: "state",
        },
        {
          model: City,
          as: "city",
        },
        {
          model: User,
          as: "user",
          where: {
            user_type: "admin",
          },
          required: true,
        },
      ],
      order: [["id", "DESC"]],
      transaction: t,
    });


    const count = values.length;
    await t.commit();
    res.json({
      success: true,
      data: values,
      total: count,
      admin_warehouses: admin_warehouses,
      currentPage: pageNumber,
      totalPages: Math.ceil(count / pageSize),
    });

  } catch (err) {
    await t.rollback();
    console.error("Fetch assignments error:", err);
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }

});

router.get("/me-pickup-list", async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { page = "1", per_page = "10", order_id, assign_status } = req.query;

    const { id: userId } = req.user;

    // const riderExist = await  Rider.findOne

    const riderExist = await Rider.findOne({
      where: { rider_user_id: userId },
      transaction: t,
    });

    if (!riderExist) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "Rider not found",
      });
    }

    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    const whereCondition = {};

    whereCondition.rider_assign_status = 1;
    whereCondition.pickup_status = assign_status;
    if (order_id) whereCondition.delivery_type = "pickup";
    if (riderExist) whereCondition.rider_id = riderExist.id;

    const values = await OrderDetail.findAll({
      where: whereCondition,
      include: [
        {
          model: User,
          as: "seller",
        },
        {
          model: Rider,
          as: "rider",
        },

        {
          model: Order,
          as: "order",
        }
        ,
        {
          model: Warehouse,
          as: "user_warehouse",
          include: [
            {
              model: Country,
              as: "country",
            },
            { model: State, as: "state" },
            { model: City, as: "city" },
          ],
        },
      ],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
      transaction: t,
    });

    const count = values.length;
    await t.commit();
    res.json({
      success: true,
      data: values,
      total: count,
      currentPage: pageNumber,
      totalPages: Math.ceil(count / pageSize),
    });

  } catch (err) {
    await t.rollback();
    console.error("Fetch assignments error:", err);
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

/**
 * =====================================
 * GET → Single Assignment
 * =====================================
 */
router.get("/:id", async (req, res) => {
  try {
    const assign = await RiderAssign.findByPk(req.params.id, {
      include: [
        { model: Rider, as: "rider" },
        { model: Order, as: "order" },
      ],
    });

    if (!assign) {
      return res.status(404).json({
        success: false,
        error: "Assignment not found",
      });
    }

    res.json({
      success: true,
      data: assign,
    });
  } catch (err) {
    console.error("Fetch assignment error:", err);
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

/**
 * =====================================
 * DELETE → Remove Assignment
 * =====================================
 */
router.delete("/:id", async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const assign = await RiderAssign.findByPk(req.params.id, {
      transaction: t,
    });

    if (!assign) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "Assignment not found",
      });
    }

    await assign.destroy({ transaction: t });
    await t.commit();

    res.json({
      success: true,
      message: "Assignment deleted successfully",
    });
  } catch (err) {
    await t.rollback();
    console.error("Delete assignment error:", err);
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

export default router;
