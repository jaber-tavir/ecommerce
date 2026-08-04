import express from "express";
import { Op } from "sequelize";
import { sequelize } from "../config/db.js";
import models from "../models/index.js";
import authMiddleware from "../middleware/auth.js";
const {
  AssignDeliveryRider,
  User,
  Order,
  OrderDetail,
  Warehouse,
  Rider,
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



router.post("/", async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { order_id, rider_id } = req.body;
    const { id: userId } = req.user;


    if (
      !Array.isArray(order_id) ||
      order_id.length === 0 ||
      !rider_id
    ) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: "Order ID and Rider ID are required",
      });
    }

    // Check order
    const orders = await Order.findAll({
      where: {
        id: order_id,
      },
      transaction: t,
    });

    if (orders.length !== order_id.length) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "One or more orders not found",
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

    // Check if already assigned
    const existingAssignments = await AssignDeliveryRider.findAll({
      where: { order_id },
      transaction: t,
    });

    const assignedMap = new Map(
      existingAssignments.map(a => [a.order_id, a])
    );

    const toCreate = [];
    const toReassign = [];

    for (const id of order_id) {
      const existing = assignedMap.get(id);

      if (!existing) {
        toCreate.push(id);
      } else if (existing.status === "assigned") {
        toReassign.push(existing.id);
      } else {
        await t.rollback();
        return res.status(400).json({
          success: false,
          error: `Order ${id} cannot be reassigned`,
        });
      }
    }

    if (toCreate.length) {
      await AssignDeliveryRider.bulkCreate(
        toCreate.map(id => ({
          order_id: id,
          rider_id,
          assign_by: userId,
          status: "assigned",
          status_updated_at: new Date(),
        })),
        { transaction: t }
      );
    }
    if (toReassign.length) {
      await AssignDeliveryRider.update(
        {
          rider_id,
          assign_by: userId,
          status: "reassigned",
          status_updated_at: new Date(),
          updated_at: new Date(),
        },
        {
          where: { id: toReassign },
          transaction: t,
        }
      );
    }

    await Order.update(
      {
        delivery_status: "rider_assigned",
        updated_at: new Date(),
      },
      {
        where: { id: order_id },
        transaction: t,
      }
    );


    // if (existingAssign) {
    //   if (existingAssign.status === 'assigned') {
    //     // Update existing assignment
    //     await AssignDeliveryRider.update(
    //       {
    //         rider_id: rider_id,  // Change to new rider
    //         assign_by: userId,
    //         status: "reassigned",  // Fixed typo: "rassigned" to "reassigned"
    //         status_updated_at: new Date(),
    //         updated_at: new Date()
    //       },
    //       {
    //         where: { id: existingAssign.id },  // Use existingAssign.id, not order_id
    //         transaction: t,
    //       }
    //     );
    //     // Get updated assignment
    //     assign = await AssignDeliveryRider.findByPk(existingAssign.id, { transaction: t });
    //   } else {
    //     await t.rollback();
    //     return res.status(400).json({
    //       success: false,
    //       error: "Sorry! Can not change rider",
    //     });
    //   }
    // } else {
    //   // Create new assignment
    //   assign = await AssignDeliveryRider.create(
    //     {
    //       order_id,
    //       rider_id,
    //       assign_by: userId,
    //       status: "assigned",
    //       status_updated_at: new Date(),
    //     },
    //     { transaction: t }
    //   );
    // }

    // // Update order status
    // await Order.update(
    //   {
    //     delivery_status: "rider_assigned",
    //     updated_at: new Date()
    //   },
    //   {
    //     where: { id: order_id },
    //     transaction: t,
    //   }
    // );

    await t.commit();

    res.status(201).json({
      success: true,
      message: "Rider assignment processed successfully",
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

router.get("/me-delivery-list", async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { page = "1", per_page = "10", start_date, end_date, order_id, assign_status, delivery_status, search } = req.query;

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

    // whereCondition.rider_assign_status = 1;
    // whereCondition.pickup_status = assign_status;
    // if (order_id) whereCondition.delivery_type = "pickup";

    if (start_date && end_date) {
      whereCondition.created_at = {
        [Op.between]: [new Date(start_date), new Date(end_date)]
      };
    }

    if (riderExist) whereCondition.rider_id = riderExist.id;
    if (delivery_status) whereCondition.status = delivery_status;

    const values = await AssignDeliveryRider.findAll({
      where: whereCondition,
      include: [
        {
          model: Order,
          as: "order",
          include: [
            {
              model: OrderDetail,
              as: "order_details",
            },
            {
              model: User,
              as: "customer",
            },
          ]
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

// Bulk rider assignment
router.post("/bulk", async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { assignments } = req.body;

    if (!Array.isArray(assignments) || !assignments.length) {
      await t.rollback();
      return res.status(400).json({
        message: "Assignments array is required",
      });
    }

    const requiredKeys = ["order_id", "rider_id"];
    const isValid = assignments.every(a =>
      requiredKeys.every(key => a[key] !== undefined)
    );

    if (!isValid) {
      await t.rollback();
      return res.status(400).json({
        message: "Invalid assignment payload. order_id and rider_id are required for each assignment",
      });
    }

    const riderIds = extractUniqueIds(assignments, "rider_id");
    const orderIds = extractUniqueIds(assignments, "order_id");

    // Validate riders and orders exist
    const [riderCount, orderCount] = await Promise.all([
      User.count({ where: { id: riderIds } }),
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
    const results = [];

    for (const assignment of assignments) {
      const { order_id, rider_id } = assignment;

      // Check if already assigned
      const existingAssign = await AssignDeliveryRider.findOne({
        where: { order_id },
        transaction: t,
      });

      if (existingAssign) {
        // Update existing assignment
        await existingAssign.update(
          {
            rider_id,
            assign_by: userId,
            status: "reassigned",
            status_updated_at: new Date(),
            updated_at: new Date()
          },
          { transaction: t }
        );
        results.push(existingAssign);
      } else {
        // Create new assignment
        const assign = await AssignDeliveryRider.create(
          {
            order_id,
            rider_id,
            assign_by: userId,
            status: "assigned",
            status_updated_at: new Date(),
          },
          { transaction: t }
        );
        results.push(assign);
      }

      // Update order status
      await Order.update(
        {
          delivery_status: "rider_assigned",
          updated_at: new Date()
        },
        {
          where: { id: order_id },
          transaction: t,
        }
      );
    }

    await t.commit();

    return res.status(201).json({
      success: true,
      message: `${results.length} assignments processed successfully`,
      data: results,
      totalAssignments: assignments.length,
      succeeded: results.length,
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

// Update rider assignment
router.post("/update", async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { order_id, rider_id } = req.body;
    const { id: userId } = req.user;

    if (!order_id || !rider_id) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: "order_id and rider_id are required",
      });
    }

    // Find existing assignment
    const existingAssign = await AssignDeliveryRider.findOne({
      where: { order_id },
      transaction: t,
    });

    if (!existingAssign) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: "No assignment found for this order",
      });
    }

    // Check if rider exists
    const rider = await User.findByPk(rider_id, { transaction: t });
    if (!rider) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: "Rider not found",
      });
    }

    // Update assignment
    await existingAssign.update(
      {
        rider_id: Number(rider_id),
        assign_by: userId,
        status: "updated",
        status_updated_at: new Date(),
        updated_at: new Date()
      },
      { transaction: t }
    );

    await t.commit();

    return res.status(200).json({
      success: true,
      message: "Rider updated successfully",
      data: existingAssign,
    });
  } catch (err) {
    await t.rollback();
    console.error("Update rider error:", err);
    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

/**
 * =====================================
 * PUT → Update Assignment Status
 * =====================================
 */
router.put("/:id/status", async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { status } = req.body;
    const { id } = req.params;
    const { id: userId } = req.user;

    if (!status) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: "status is required",
      });
    }

    const validStatuses = ["pending", "assigned", "picked_up", "in_transit", "delivered", "cancelled"];
    if (!validStatuses.includes(status)) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: `Invalid status. Must be one of: ${validStatuses.join(", ")}`,
      });
    }

    const assign = await AssignDeliveryRider.findByPk(id, { transaction: t });
    if (!assign) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "Assignment not found",
      });
    }

    // Update assignment status
    await assign.update(
      {
        status,
        status_updated_at: new Date(),
        updated_at: new Date()
      },
      { transaction: t }
    );

    // Also update order status if needed
    if (status === "delivered") {
      await Order.update(
        {
          delivery_status: "delivered",
          delivered_at: new Date(),
          updated_at: new Date()
        },
        {
          where: { id: assign.order_id },
          transaction: t,
        }
      );
    }

    await t.commit();

    res.json({
      success: true,
      message: "Status updated successfully",
      data: assign,
    });
  } catch (err) {
    await t.rollback();
    console.error("Update status error:", err);
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});


router.put("/:id/update-status-by-rider", authMiddleware, async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { rider_id, status } = req.body;
    const order_id = req.params.id; // Route parameter থেকে order_id নিন
    const { id: userId } = req.user;

    // console.log(`Updating status for order: ${order_id}, rider: ${rider_id}, status: ${status}`);

    if (!order_id || !rider_id || !status) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: "order_id, rider_id and status are required",
      });
    }

    // Validate status
    const validStatuses = ['assigned', 'reassigned', 'picked_up', 'on_the_way', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: `Invalid status. Valid statuses are: ${validStatuses.join(', ')}`,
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

    // Check if assignment exists for this order and rider
    const existingAssign = await AssignDeliveryRider.findOne({
      where: {
        order_id,
        rider_id // Check that this rider is assigned to this order
      },
      transaction: t,
    });

    if (!existingAssign) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "No assignment found for this rider and order",
      });
    }

    // Update assignment status
    await AssignDeliveryRider.update(
      {
        status: status,
        updated_at: new Date(),
      },
      {
        where: { id: existingAssign.id },
        transaction: t,
      }
    );

    // Get updated assignment
    const updatedAssign = await AssignDeliveryRider.findByPk(existingAssign.id, {
      transaction: t,
      include: [{ model: Rider, as: 'rider' }]
    });

    // Map status to delivery_status if needed
    let deliveryStatus = status;
    const statusMap = {
      'assigned': 'rider_assigned',
      'reassigned': 'rider_assigned',
      'picked_up': 'in_courier',
      'on_the_way': 'on_the_way',
      'delivered': 'delivered',
      'cancelled': 'cancelled'
    };

    if (statusMap[status]) {
      deliveryStatus = statusMap[status];
    }

    // Update order status
    await Order.update(
      {
        delivery_status: deliveryStatus,
        updated_at: new Date()
      },
      {
        where: { id: order_id },
        transaction: t,
      }
    );


    await t.commit();

    res.status(200).json({
      success: true,
      message: getStatusMessage(status),
      data: updatedAssign,
      order_status: deliveryStatus
    });

  } catch (err) {
    await t.rollback();
    console.error("Update status by rider error:", err);
    res.status(500).json({
      success: false,
      error: "Failed to update status",
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});

// Helper function for status messages
function getStatusMessage(status) {
  const messages = {
    'assigned': 'Rider assigned successfully',
    'reassigned': 'Rider reassigned successfully',
    'picked_up': 'Order picked up successfully',
    'on_the_way': 'Order is on the way',
    'delivered': 'Order delivered successfully',
    'cancelled': 'Order cancelled'
  };
  return messages[status] || 'Status updated successfully';
}

/**
 * =====================================
 * GET → All Assignments (pagination + filters)
 * =====================================
 */
router.get("/", async (req, res) => {
  try {
    const {
      page = "1",
      per_page = "10",
      order_id,
      rider_id,
      status,
      start_date,
      end_date
    } = req.query;

    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    const whereCondition = {};

    if (order_id) whereCondition.order_id = order_id;
    if (rider_id) whereCondition.rider_id = rider_id;
    if (status) whereCondition.status = status;

    // Date range filter
    if (start_date || end_date) {
      whereCondition.created_at = {};
      if (start_date) whereCondition.created_at[Op.gte] = new Date(start_date);
      if (end_date) whereCondition.created_at[Op.lte] = new Date(end_date);
    }

    const { rows, count } = await AssignDeliveryRider.findAndCountAll({
      where: whereCondition,
      include: [
        {
          model: User,
          as: "rider",
          attributes: ["id", "name", "email", "phone"]
        },
        {
          model: Order,
          as: "order",
          attributes: ["id", "order_number", "total_amount", "delivery_address"]
        },
        {
          model: User,
          as: "assigner",
          attributes: ["id", "name", "email"]
        }
      ],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["created_at", "DESC"]],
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

/**
 * =====================================
 * GET → Assignments for Current Rider
 * =====================================
 */
router.get("/me/assignments", async (req, res) => {
  try {
    const {
      page = "1",
      per_page = "10",
      status
    } = req.query;

    const { id: userId } = req.user;

    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    const whereCondition = {
      rider_id: userId
    };

    if (status) whereCondition.status = status;

    const { rows, count } = await AssignDeliveryRider.findAndCountAll({
      where: whereCondition,
      include: [
        {
          model: Order,
          as: "order",
          include: [
            {
              model: User,
              as: "customer",
              attributes: ["id", "name", "phone", "address"]
            }
          ]
        }
      ],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["status_updated_at", "DESC"]],
    });

    res.json({
      success: true,
      data: rows,
      total: count,
      currentPage: pageNumber,
      totalPages: Math.ceil(count / pageSize),
    });
  } catch (err) {
    console.error("Fetch rider assignments error:", err);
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
    const assign = await AssignDeliveryRider.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "rider",
          attributes: ["id", "name", "email", "phone", "profile_image"]
        },
        {
          model: Order,
          as: "order",
          include: [
            {
              model: User,
              as: "customer",
              attributes: ["id", "name", "phone", "address", "email"]
            }
          ]
        },
        {
          model: User,
          as: "assigner",
          attributes: ["id", "name", "email"]
        }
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
    const assign = await AssignDeliveryRider.findByPk(req.params.id, {
      transaction: t,
    });

    if (!assign) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "Assignment not found",
      });
    }

    // Update order status if needed
    await Order.update(
      {
        delivery_status: "pending",
        updated_at: new Date()
      },
      {
        where: { id: assign.order_id },
        transaction: t,
      }
    );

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

/**
 * =====================================
 * GET → Assignment Statistics
 * =====================================
 */
router.get("/stats/summary", async (req, res) => {
  try {
    const { rider_id } = req.query;
    const whereCondition = {};

    if (rider_id) whereCondition.rider_id = rider_id;

    const total = await AssignDeliveryRider.count({ where: whereCondition });

    const statusCounts = await AssignDeliveryRider.findAll({
      where: whereCondition,
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['status']
    });

    // Calculate daily assignments for last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const dailyStats = await AssignDeliveryRider.findAll({
      where: {
        ...whereCondition,
        created_at: {
          [Op.gte]: sevenDaysAgo
        }
      },
      attributes: [
        [sequelize.fn('DATE', sequelize.col('created_at')), 'date'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: [sequelize.fn('DATE', sequelize.col('created_at'))],
      order: [[sequelize.fn('DATE', sequelize.col('created_at')), 'ASC']]
    });

    res.json({
      success: true,
      data: {
        total_assignments: total,
        status_counts: statusCounts,
        daily_stats: dailyStats
      }
    });
  } catch (err) {
    console.error("Fetch stats error:", err);
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

export default router;