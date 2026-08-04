// routes/riderRatingRoutes.js
import express from "express";
import { Op } from "sequelize";
import { sequelize } from "../config/db.js";
import models from "../models/index.js";
const { RiderRating, Rider, User, Seller, OrderDetail, Order } = models;
const router = express.Router();

// GET all rider ratings with pagination, search, and filters
router.get("/", async (req, res) => {
  try {
    const {
      search,
      page = "1",
      per_page = "10",
      rider_id,
      rating_from,
      min_rating,
      max_rating,
      start_date,
      end_date
    } = req.query;

    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    let whereCondition = {};

    // Search condition
    if (search && search.trim() !== "") {
      whereCondition = {
        [Op.or]: [
          { comment: { [Op.like]: `%${search}%` } },
          { '$rider.full_name$': { [Op.like]: `%${search}%` } },
          { '$seller.name$': { [Op.like]: `%${search}%` } },
          { '$customer.name$': { [Op.like]: `%${search}%` } },
          { '$order_detail.order.code$': { [Op.like]: `%${search}%` } }
        ]
      };
    }

    // Filter by rider
    if (rider_id && rider_id !== "all") {
      whereCondition.rider_id = rider_id;
    }

    // Filter by rating from (seller/customer)
    if (rating_from && rating_from !== "all") {
      whereCondition.rating_from = rating_from;
    }

    // Filter by minimum rating
    if (min_rating && !isNaN(min_rating)) {
      whereCondition.rating = {
        ...whereCondition.rating,
        [Op.gte]: parseInt(min_rating)
      };
    }

    // Filter by maximum rating
    if (max_rating && !isNaN(max_rating)) {
      whereCondition.rating = {
        ...whereCondition.rating,
        [Op.lte]: parseInt(max_rating)
      };
    }

    // Filter by date range
    if (start_date && end_date) {
      whereCondition.created_at = {
        [Op.between]: [new Date(start_date), new Date(end_date)]
      };
    }

    const ratings = await RiderRating.findAll({
      where: whereCondition,
      include: [
        {
          model: Rider,
          as: 'rider',
          attributes: ['id', 'full_name', 'mobile', 'vehicle_number'],
          required: false
        },
        {
          model: Seller,
          as: 'seller',
          attributes: ['id', 'name', 'phone'],
          required: false
        },
        {
          model: User,
          as: 'customer',
          attributes: ['id', 'name', 'phone'],
          required: false
        },
        {
          model: OrderDetail,
          as: 'order_detail',
          attributes: ['id'],
          include: [{
            model: Order,
            as: 'order',
            attributes: ['id', 'code', 'created_at']
          }],
          required: false
        }
      ],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["created_at", "DESC"]],
    });

    const total = await RiderRating.count({
      where: whereCondition,
      include: [
        {
          model: Rider,
          as: 'rider',
          required: false
        },
        {
          model: Seller,
          as: 'seller',
          required: false
        },
        {
          model: User,
          as: 'customer',
          required: false
        }
      ]
    });

    res.json({
      success: true,
      data: ratings,
      total,
      currentPage: pageNumber,
      totalPages: Math.ceil(total / pageSize),
      filters: {
        search,
        rider_id,
        rating_from,
        min_rating,
        max_rating,
        start_date,
        end_date
      }
    });
  } catch (err) {
    console.error('Error fetching rider ratings:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

// GET rider ratings for a specific rider
router.get("/rider/:rider_id", async (req, res) => {
  try {
    const { rider_id } = req.params;
    const { page = "1", per_page = "10", rating_from } = req.query;

    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    let whereCondition = { rider_id };

    if (rating_from && rating_from !== "all") {
      whereCondition.rating_from = rating_from;
    }

    const ratings = await RiderRating.findAll({
      where: whereCondition,
      include: [
        {
          model: Seller,
          as: 'seller',
          attributes: ['id', 'name', 'phone'],
          required: false
        },
        {
          model: User,
          as: 'customer',
          attributes: ['id', 'name', 'phone'],
          required: false
        },
        {
          model: OrderDetail,
          as: 'order_detail',
          attributes: ['id'],
          include: [{
            model: Order,
            as: 'order',
            attributes: ['id', 'code', 'created_at']
          }],
          required: false
        }
      ],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["created_at", "DESC"]],
    });

    // Calculate average rating and stats
    const stats = await RiderRating.findAll({
      where: whereCondition,
      attributes: [
        [sequelize.fn('AVG', sequelize.col('rating')), 'average_rating'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'total_ratings'],
        [sequelize.fn('COUNT', sequelize.fn('DISTINCT', sequelize.col('rating_from'))), 'rating_sources'],
        [sequelize.fn('SUM', sequelize.literal('CASE WHEN rating = 5 THEN 1 ELSE 0 END')), 'five_star'],
        [sequelize.fn('SUM', sequelize.literal('CASE WHEN rating = 4 THEN 1 ELSE 0 END')), 'four_star'],
        [sequelize.fn('SUM', sequelize.literal('CASE WHEN rating = 3 THEN 1 ELSE 0 END')), 'three_star'],
        [sequelize.fn('SUM', sequelize.literal('CASE WHEN rating = 2 THEN 1 ELSE 0 END')), 'two_star'],
        [sequelize.fn('SUM', sequelize.literal('CASE WHEN rating = 1 THEN 1 ELSE 0 END')), 'one_star']
      ],
      raw: true
    });

    const total = await RiderRating.count({ where: whereCondition });

    // Get rider info
    const rider = await Rider.findByPk(rider_id, {
      attributes: ['id', 'full_name', 'mobile', 'vehicle_number', 'profile_photo']
    });

    res.json({
      success: true,
      data: {
        ratings,
        rider,
        stats: stats[0] || {},
        total,
        currentPage: pageNumber,
        totalPages: Math.ceil(total / pageSize)
      }
    });
  } catch (err) {
    console.error('Error fetching rider ratings:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

// POST create or update rider rating
router.post("/", async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const {
      rider_id,
      order_id,
      rating,
      comment,
      rating_from
    } = req.body;

    const userId = req.user.id;

    // Validation
    if (!rider_id || !rating) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: "Rider ID, rating are required"
      });
    }

    if (rating < 1 || rating > 5) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: "Rating must be between 1 and 5"
      });
    }

    if (!['seller', 'customer'].includes(rating_from)) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: "rating_from must be either 'seller' or 'customer'"
      });
    }

    // Check if rider exists
    const rider = await Rider.findByPk(rider_id, { transaction: t });
    if (!rider) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "Rider not found"
      });
    }

    // Check if order_details exists

    if (order_id) {

      const orderDetail = await OrderDetail.findOne({
        where: { id: order_id },
        transaction: t
      });

      if (!orderDetail) {
        await t.rollback();
        return res.status(404).json({
          success: false,
          error: "Order not found"
        });
      }

    }

    let ratingData;

    // if (existingRating) {
    //   // Update existing rating
    //   existingRating.rating = rating;
    //   existingRating.comment = comment || existingRating.comment;
    //   await existingRating.save({ transaction: t });
    //   ratingData = existingRating;
    // } else {
    // Create new rating
    const ratingObj = {
      rider_id,
      rating,
      comment,
      rating_from,
      order_details_id: order_id,
    };

    const searchCondition = {
      rider_id,
      order_details_id: order_id,
      [rating_from === 'seller' ? 'seller_id' : 'customer_id']: userId
    };


    // Set either seller_id or customer_id based on rating_from
    if (rating_from === 'seller') {
      ratingObj.seller_id = userId;

      // Get seller ID if user is a seller
      const seller = await Seller.findOne({
        where: { user_id: userId },
        transaction: t
      });

      if (seller) {
        ratingObj.seller_id = seller.id;
        searchCondition.seller_id = seller.id;
      }
    } else {
      ratingObj.customer_id = userId;
      searchCondition.customer_id = userId;
    }


    // Build search condition for existing rating




    // Check if rating already exists
    const existingRating = await RiderRating.findOne({
      where: searchCondition,
      transaction: t
    });

    if (existingRating) {
      await t.rollback();
      return res.status(405).json({
        success: false,
        message: "This rider has already been rated by you"
      });
    }


    ratingData = await RiderRating.create(ratingObj, { transaction: t });


    await t.commit();

    // Calculate average rating for the rider
    const ratingStats = await RiderRating.findAll({
      where: { rider_id },
      attributes: [
        [sequelize.fn('AVG', sequelize.col('rating')), 'average_rating'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'total_ratings']
      ],
      raw: true
    });

    // Update rider's average rating in rider table if needed
    const avgRating = parseFloat(ratingStats[0]?.average_rating || 0);
    await rider.update({
      average_rating: avgRating.toFixed(1),
      total_ratings: ratingStats[0]?.total_ratings || 0
    });

    res.status(201).json({
      success: true,
      message: "Rating submitted successfully",
      data: {
        // rating: ratingData,
        stats: {
          average_rating: avgRating.toFixed(1),
          total_ratings: ratingStats[0]?.total_ratings || 0
        }
      }
    });

  } catch (err) {
    await t.rollback();
    console.error('Error creating rider rating:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

// GET rating summary for dashboard
router.get("/stats/summary", async (req, res) => {
  try {
    const { rider_id, start_date, end_date } = req.query;

    let whereCondition = {};

    if (rider_id && rider_id !== "all") {
      whereCondition.rider_id = rider_id;
    }

    if (start_date && end_date) {
      whereCondition.created_at = {
        [Op.between]: [new Date(start_date), new Date(end_date)]
      };
    }

    // Overall stats
    const overallStats = await RiderRating.findAll({
      where: whereCondition,
      attributes: [
        [sequelize.fn('AVG', sequelize.col('rating')), 'average_rating'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'total_ratings'],
        [sequelize.fn('COUNT', sequelize.fn('DISTINCT', sequelize.col('rider_id'))), 'unique_riders'],
        [sequelize.fn('COUNT', sequelize.fn('DISTINCT', sequelize.col('rating_from'))), 'rating_sources']
      ],
      raw: true
    });

    // Rating distribution
    const ratingDistribution = await RiderRating.findAll({
      where: whereCondition,
      attributes: [
        'rating',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['rating'],
      order: [['rating', 'DESC']],
      raw: true
    });

    // Rating by source (seller/customer)
    const ratingBySource = await RiderRating.findAll({
      where: whereCondition,
      attributes: [
        'rating_from',
        [sequelize.fn('AVG', sequelize.col('rating')), 'avg_rating'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['rating_from'],
      raw: true
    });

    // Top rated riders
    const topRiders = await RiderRating.findAll({
      where: whereCondition,
      attributes: [
        'rider_id',
        [sequelize.fn('AVG', sequelize.col('rating')), 'avg_rating'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'total_ratings']
      ],
      group: ['rider_id'],
      include: [{
        model: Rider,
        as: 'rider',
        attributes: ['id', 'full_name', 'profile_photo']
      }],
      order: [[sequelize.literal('avg_rating'), 'DESC']],
      limit: 10,
      raw: true,
      nest: true
    });

    // Recent ratings
    const recentRatings = await RiderRating.findAll({
      where: whereCondition,
      include: [
        {
          model: Rider,
          as: 'rider',
          attributes: ['id', 'full_name']
        },
        {
          model: OrderDetail,
          as: 'order_detail',
          attributes: ['id'],
          include: [{
            model: Order,
            as: 'order',
            attributes: ['code']
          }]
        }
      ],
      order: [['created_at', 'DESC']],
      limit: 10
    });

    res.json({
      success: true,
      data: {
        overall: overallStats[0] || {},
        distribution: ratingDistribution,
        by_source: ratingBySource,
        top_riders: topRiders,
        recent_ratings: recentRatings
      }
    });
  } catch (err) {
    console.error('Error fetching rating stats:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

// GET single rating by ID
router.get("/:id", async (req, res) => {
  try {
    const rating = await RiderRating.findByPk(req.params.id, {
      include: [
        {
          model: Rider,
          as: 'rider',
          attributes: ['id', 'full_name', 'mobile', 'vehicle_number']
        },
        {
          model: Seller,
          as: 'seller',
          attributes: ['id', 'name', 'phone']
        },
        {
          model: User,
          as: 'customer',
          attributes: ['id', 'name', 'phone']
        },
        {
          model: OrderDetail,
          as: 'order_detail',
          include: [{
            model: Order,
            as: 'order',
            attributes: ['id', 'code', 'created_at']
          }]
        }
      ]
    });

    if (!rating) {
      return res.status(404).json({
        success: false,
        error: "Rating not found"
      });
    }

    res.json({
      success: true,
      data: rating
    });
  } catch (err) {
    console.error('Error fetching rating:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

// PUT update rating
router.put("/:id", async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    const ratingRecord = await RiderRating.findByPk(id, { transaction: t });
    if (!ratingRecord) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "Rating not found"
      });
    }

    // Validation
    if (rating && (rating < 1 || rating > 5)) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: "Rating must be between 1 and 5"
      });
    }

    const updateData = {};
    if (rating !== undefined) updateData.rating = rating;
    if (comment !== undefined) updateData.comment = comment;

    await ratingRecord.update(updateData, { transaction: t });

    await t.commit();

    // Recalculate rider's average rating
    const ratingStats = await RiderRating.findAll({
      where: { rider_id: ratingRecord.rider_id },
      attributes: [
        [sequelize.fn('AVG', sequelize.col('rating')), 'average_rating'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'total_ratings']
      ],
      raw: true
    });

    // Update rider's average rating
    const rider = await Rider.findByPk(ratingRecord.rider_id);
    if (rider) {
      const avgRating = parseFloat(ratingStats[0]?.average_rating || 0);
      await rider.update({
        average_rating: avgRating.toFixed(1),
        total_ratings: ratingStats[0]?.total_ratings || 0
      });
    }

    res.json({
      success: true,
      message: "Rating updated successfully",
      data: ratingRecord
    });

  } catch (err) {
    await t.rollback();
    console.error('Error updating rating:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

// DELETE rating
router.delete("/:id", async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;

    const rating = await RiderRating.findByPk(id, { transaction: t });
    if (!rating) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "Rating not found"
      });
    }

    const riderId = rating.rider_id;
    await rating.destroy({ transaction: t });

    await t.commit();

    // Recalculate rider's average rating after deletion
    const ratingStats = await RiderRating.findAll({
      where: { rider_id: riderId },
      attributes: [
        [sequelize.fn('AVG', sequelize.col('rating')), 'average_rating'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'total_ratings']
      ],
      raw: true
    });

    // Update rider's average rating
    const rider = await Rider.findByPk(riderId);
    if (rider) {
      const avgRating = parseFloat(ratingStats[0]?.average_rating || 0);
      await rider.update({
        average_rating: avgRating.toFixed(1),
        total_ratings: ratingStats[0]?.total_ratings || 0
      });
    }

    res.json({
      success: true,
      message: "Rating deleted successfully"
    });

  } catch (err) {
    await t.rollback();
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

// Export the router
export default router;