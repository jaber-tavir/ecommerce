// routes/riderRoutes.js
import express from "express";
import { Op } from "sequelize";
import { sequelize } from "../config/db.js";
import models from "../models/index.js";
const { BankDetail, Rider, User, Warehouse, Country, State, City, Division, District, Upazilla, Union, OrderDetail, AssignDeliveryRider } = models;
const router = express.Router();
import multer from "multer";
import path from "path";
import fs from "fs";
import bcrypt from "bcryptjs";
import authMiddleware from "../middleware/auth.js";
import { checkAuth } from "../utils/commonHelper.js";
// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    const filename = file.fieldname + '-' + uniqueSuffix + extension;
    cb(null, filename);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image and PDF files are allowed'));
    }
  }
});

// Multiple file upload middleware
const uploadFiles = upload.fields([
  { name: 'profile_photo', maxCount: 1 },
  { name: 'nid_front', maxCount: 1 },
  { name: 'nid_back', maxCount: 1 },
  { name: 'license_image', maxCount: 1 }
]);

// File serve route
router.get("/file/:filename", authMiddleware, async (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(process.cwd(), 'uploads', 'riders', filename);

  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).json({ error: 'File not found' });
  }
});

// GET all riders with pagination, search, and filters
router.get("/all-rider", authMiddleware, async (req, res) => {
  try {

    const whereCondition = {
      status: 1,
    };

    const riders = await Rider.findAll({
      where: whereCondition,
      include: [
        {
          model: User,
          as: "created_by",
          attributes: ["id", "name", "email"],
        },
        {
          model: Warehouse,
          as: "warehouse",
          attributes: ["id", "title", "contact_person", "phone"],
          include: [
            { model: City, as: "city", attributes: ["id", "name"] },
            { model: State, as: "state", attributes: ["id", "name"] },
            { model: Country, as: "country", attributes: ["id", "name"] },
          ],
        },
        {
          model: Country,
          as: "country",
          attributes: ["id", "name", "code"],
        },
        {
          model: State,
          as: "state",
          attributes: ["id", "name"],
        },
        {
          model: City,
          as: "city",
          attributes: ["id", "name"],
        },
      ],

      order: [["id", "DESC"]],
    });

    res.json({
      success: true,
      data: riders,
    });
  } catch (err) {
    console.error("Error fetching rider:", err);
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});


router.get("/", async (req, res) => {
  try {
    const {
      search,
      page = "1",
      per_page = "10",
      rider_id,
      warehouse_id,
      status,
      vehicle_type,
      gender
    } = req.query;

    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    let whereCondition = {};

    // Search condition
    if (search && search.trim() !== "") {
      whereCondition = {
        [Op.or]: [
          { full_name: { [Op.like]: `%${search}%` } },
          { mobile: { [Op.like]: `%${search}%` } },
          { alt_mobile: { [Op.like]: `%${search}%` } },
          { email: { [Op.like]: `%${search}%` } },
          { vehicle_number: { [Op.like]: `%${search}%` } },
          { nid_number: { [Op.like]: `%${search}%` } },
          { driving_license: { [Op.like]: `%${search}%` } },
          { vehicle_brand: { [Op.like]: `%${search}%` } },
          { vehicle_model: { [Op.like]: `%${search}%` } },
          { working_area: { [Op.like]: `%${search}%` } },
          { present_address: { [Op.like]: `%${search}%` } }
        ]
      };
    }

    // Filter by specific rider
    if (rider_id && rider_id !== "all") {
      whereCondition.id = rider_id;
    }

    // Filter by warehouse
    if (warehouse_id && warehouse_id !== "all") {
      whereCondition.warehouse_id = warehouse_id;
    }

    // Filter by status
    if (status && status !== "all") {
      whereCondition.status = status;
    }

    // Filter by vehicle type
    if (vehicle_type && vehicle_type !== "all") {
      whereCondition.vehicle_type = vehicle_type;
    }

    // Filter by gender
    if (gender && gender !== "all") {
      whereCondition.gender = gender;
    }

    console.log('Where condition:', whereCondition);

    const riders = await Rider.findAll({
      where: whereCondition,
      include: [
        {
          model: User,
          as: 'created_by',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Warehouse,
          as: 'warehouse',
          attributes: ['id', 'title', 'contact_person', 'phone'],
          include: [
            { model: City, as: 'city', attributes: ['id', 'name'] },
            { model: State, as: 'state', attributes: ['id', 'name'] },
            { model: Country, as: 'country', attributes: ['id', 'name'] }
          ]
        },
        {
          model: Country,
          as: 'country',
          attributes: ['id', 'name', 'code']
        },
        {
          model: State,
          as: 'state',
          attributes: ['id', 'name']
        },
        {
          model: City,
          as: 'city',
          attributes: ['id', 'name']
        },

      ],
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
    });

    const total = await Rider.count({ where: whereCondition });

    res.json({
      success: true,
      data: riders,
      total,
      currentPage: pageNumber,
      totalPages: Math.ceil(total / pageSize),
      filters: {
        search,
        rider_id,
        warehouse_id,
        status,
        vehicle_type,
        gender
      }
    });
  } catch (err) {
    console.error('Error fetching riders:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

// GET single rider by ID

router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const { id: userId } = req.user

    // const rider = await Rider.findOne({
    //   where: { rider_id: riderId },
    //   transaction
    // });

    const rider = await Rider.findOne({
      where: { rider_user_id: userId },
      include: [
        {
          model: User,
          as: 'created_by',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Warehouse,
          as: 'warehouse',
          attributes: ['id', 'title', 'contact_person', 'phone'],
          include: [
            { model: City, as: 'city', attributes: ['id', 'name'] },
            { model: State, as: 'state', attributes: ['id', 'name'] },
            { model: Country, as: 'country', attributes: ['id', 'name'] },
            { model: User, as: 'user' }
          ]
        },
        {
          model: Country,
          as: 'country',
          attributes: ['id', 'name', 'code']
        },
        {
          model: State,
          as: 'state',
          attributes: ['id', 'name']
        },
        {
          model: City,
          as: 'city',
          attributes: ['id', 'name']
        },
        {
          model: User, as: 'user',

          include: [
            { model: BankDetail, as: 'bank_details' },
          ]
        }

      ]
    });

    if (!rider) {
      return res.status(404).json({
        success: false,
        error: "Rider not found"
      });
    }

    res.json({
      success: true,
      data: rider
    });
  } catch (err) {
    console.error('Error fetching rider:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const rider = await Rider.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'created_by',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Warehouse,
          as: 'warehouse',
          attributes: ['id', 'title', 'contact_person', 'phone'],
          include: [
            { model: City, as: 'city', attributes: ['id', 'name'] },
            { model: State, as: 'state', attributes: ['id', 'name'] },
            { model: Country, as: 'country', attributes: ['id', 'name'] },
            { model: User, as: 'user' }
          ]
        },
        {
          model: Country,
          as: 'country',
          attributes: ['id', 'name', 'code']
        },
        {
          model: State,
          as: 'state',
          attributes: ['id', 'name']
        },
        {
          model: City,
          as: 'city',
          attributes: ['id', 'name']
        },

      ]
    });

    if (!rider) {
      return res.status(404).json({
        success: false,
        error: "Rider not found"
      });
    }

    res.json({
      success: true,
      data: rider
    });
  } catch (err) {
    console.error('Error fetching rider:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

// POST create new rider

router.post('/delete-bank-account', authMiddleware, async (req, res) => {

  const t = await sequelize.transaction();
  try {
    const { id: userId } = req.user;
    const user = await User.findByPk(userId, { transaction: t });

    if (!user) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "User not found"
      });
    }

    // Parse form data
    let {
      new_password,
    } = req.body;


    const hashedPassword = await bcrypt.hash(new_password, 10);

    const newUser = await User.update({
      password: hashedPassword,

    }, {
      where: {
        id: userId,
      },
      transaction: t
    });



    await t.commit();

    res.status(201).json({
      success: true,
      message: "Password changed successfully",
      data: newUser
    });

  } catch (err) {
    await t.rollback();

    console.error('Error creating rider:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
})

router.post('/change-password', uploadFiles, authMiddleware, async (req, res) => {

  const t = await sequelize.transaction();
  try {
    const { id: userId } = req.user;
    const user = await User.findByPk(userId, { transaction: t });

    if (!user) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "User not found"
      });
    }

    // Parse form data
    let {
      new_password,
    } = req.body;


    const hashedPassword = await bcrypt.hash(new_password, 10);

    const newUser = await User.update({
      password: hashedPassword,

    }, {
      where: {
        id: userId,
      },
      transaction: t
    });



    await t.commit();

    res.status(201).json({
      success: true,
      message: "Password changed successfully",
      data: newUser
    });

  } catch (err) {
    await t.rollback();

    console.error('Error creating rider:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
})

router.post('/', uploadFiles, async (req, res) => {
  req.user = await checkAuth(req);
  const t = await sequelize.transaction();
  try {
    const userId = req?.user?.id;
    if (req?.user) {
      const user = await User.findByPk(userId, { transaction: t });

      if (!user) {
        await t.rollback();
        return res.status(404).json({
          success: false,
          error: "User not found"
        });
      }
    }

    const generateRiderId = () => {
      return Math.floor(10000000 + Math.random() * 90000000).toString();
    };


    const generateUniqueRiderId = async (transaction) => {
      let riderId;
      let exists = true;

      while (exists) {
        riderId = generateRiderId();

        const rider = await Rider.findOne({
          where: { rider_id: riderId },
          transaction
        });

        exists = !!rider;
      }

      return riderId;
    };

    // Parse form data
    let {
      full_name,
      mobile,
      alt_mobile,
      email,
      gender,
      dob,
      joining_date,
      license_expiry,
      country_id,
      state_id,
      city_id,
      post_code,
      present_address,
      working_area,
      warehouse_id,
      vehicle_type,
      vehicle_number,
      vehicle_brand,
      vehicle_model,
      vehicle_color,
      nid_number,
      driving_license,
      division_id,
      district_id,
      upazilla_id,
      union_id,
      status = "1",
      created_at_is_custom = false,
      custom_dob,
      custom_joining_date,
      custom_license_expiry,
      password
    } = req.body;


    // Clean up IDs
    const cleanId = (id) => {
      if (!id) return "";
      if (typeof id === 'string') return id;
      if (typeof id === 'object' && id !== null) {
        if (id.value) return String(id.value);
        if (id.id) return String(id.id);
      }
      return String(id);
    };

    country_id = cleanId(country_id);
    state_id = cleanId(state_id);
    city_id = cleanId(city_id);
    warehouse_id = cleanId(warehouse_id);

    // Clean email
    if (email === "" || email === null || email === undefined) {
      email = null;
    } else {
      email = String(email).trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          error: "Please enter a valid email address"
        });
      }
    }

    // Required fields validation
    if (!full_name || !mobile) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: "Full name and mobile are required"
      });
    }

    // Check if mobile already exists
    const existingMobile = await Rider.findOne({
      where: { mobile },
      transaction: t
    });

    if (existingMobile) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: "Mobile number already exists"
      });
    }

    // Handle custom dates
    let dobDate = null;
    let joiningDate = null;
    let licenseExpiryDate = null;

    // Process DOB
    if (created_at_is_custom === "true" || created_at_is_custom === true) {
      if (custom_dob) {
        dobDate = new Date(custom_dob);
      }
    } else if (dob) {
      dobDate = new Date(dob);
    }

    // Process joining date
    if (custom_joining_date) {
      joiningDate = new Date(custom_joining_date);
    } else if (joining_date) {
      joiningDate = new Date(joining_date);
    }

    // Process license expiry
    if (custom_license_expiry) {
      licenseExpiryDate = new Date(custom_license_expiry);
    } else if (license_expiry) {
      licenseExpiryDate = new Date(license_expiry);
    }

    // Handle file uploads
    const files = req.files || {};
    const fileData = {};

    // Process each file field
    const fileFields = [
      'profile_photo',
      'nid_front',
      'nid_back',
      'license_image'
    ];

    for (const field of fileFields) {
      if (files[field] && files[field][0]) {
        fileData[field] = files[field][0].filename;
        console.log(`File saved for ${field}:`, fileData[field]);
      }
    }

    const existingUser = await User.findOne({
      where: { email },
      transaction: t,
    });

    if (existingUser) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: "Mobile number already exists"
      });
    }


    const rider_id = await generateUniqueRiderId(t);
    const hashedPassword = await bcrypt.hash(password, 10);


    const newUser = await User.create({
      name: full_name,
      first_name: full_name,
      user_type: "rider",
      email: email,
      phone: mobile,
      address: present_address,
      password: hashedPassword,
      status: req?.user ? "active" : "inactive",
    }, { transaction: t });

    // Create rider data
    const riderData = {
      rider_id,
      full_name,
      mobile,
      alt_mobile,
      email,
      gender,
      country_id,
      state_id,
      city_id,
      post_code,
      present_address,
      working_area,
      // warehouse_id,
      ...(req.user && { warehouse_id }),
      vehicle_type,
      vehicle_number,
      vehicle_brand,
      vehicle_model,
      vehicle_color,
      nid_number,
      driving_license,
      division_id,
      district_id,
      upazilla_id,
      union_id,
      status: req?.user ? 1 : 0,
      ...(req.user && { user_id: userId }),
      rider_user_id: newUser.id,
      ...fileData
    };

    // console.log('📤 Rider data to save:', riderData);

    // Only add dates if they are valid
    if (dobDate && !isNaN(dobDate.getTime())) {
      riderData.dob = dobDate;
    }

    if (joiningDate && !isNaN(joiningDate.getTime())) {
      riderData.joining_date = joiningDate;
    }

    if (licenseExpiryDate && !isNaN(licenseExpiryDate.getTime())) {
      riderData.license_expiry = licenseExpiryDate;
    }

    const rider = await Rider.create(riderData, { transaction: t });

    await t.commit();

    res.status(201).json({
      success: true,
      message: "Rider created successfully",
      data: rider
    });

  } catch (err) {
    await t.rollback();

    // Clean up uploaded files if transaction fails
    if (req.files) {
      Object.values(req.files).forEach(fileArray => {
        fileArray.forEach(file => {
          const filePath = path.join('uploads', file.filename);
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        });
      });
    }

    console.error('Error creating rider:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

// PUT update rider

router.post('/profile/update', uploadFiles, authMiddleware, async (req, res) => {

  const t = await sequelize.transaction();
  try {
    const { id: userId } = req.user;
    const riderId = req.params.id;

    const user = await User.findByPk(userId, { transaction: t });
    if (!user) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "User not found"
      });
    }



    // Parse form data
    let {
      full_name,
      mobile,
      alt_mobile,
      gender,
      post_code,
      present_address,
      working_area,
      id,
      bank_details,
    } = req.body;

    const rider = await Rider.findByPk(id, { transaction: t });
    if (!rider) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "Rider not found"
      });
    }


    if (bank_details && Array.isArray(bank_details) && bank_details.length > 0) {
      try {
        // Take first JSON string and parse
        const jsonString = bank_details[0];
        const bankDetailsArray = JSON.parse(jsonString);

        const processedDetails = bankDetailsArray.map(bankDetail => ({
          id: bankDetail.id,
          bank_name: bankDetail.bank_name || '',
          account_holder_name: bankDetail.account_holder_name || '',
          account_no: bankDetail.account_no || '',
          routing_no: bankDetail.routing_no || '',
          swift_code: bankDetail.swift_code || '',
          branch_name: bankDetail.branch_name || '',
          address: bankDetail.address || '',
          set_primary: bankDetail.set_primary || false,
        }));


        for (const detail of processedDetails) {
          if (detail.id && detail.id < 1000000) {

            await BankDetail.update({
              bank_name: detail.bank_name,
              account_holder_name: detail.account_holder_name,
              account_no: detail.account_no,
              routing_no: detail.routing_no,
              swift_code: detail.swift_code,
              branch_name: detail.branch_name,
              address: detail.address,
              set_primary: detail.set_primary,
            }, {
              where: {
                id: detail.id,
                user_id: userId
              },
              transaction: t
            });

          } else {

            await BankDetail.create({
              user_id: userId,
              bank_name: detail.bank_name || '',
              account_holder_name: detail.account_holder_name || '',
              account_no: detail.account_no || '',
              routing_no: detail.routing_no || '',
              swift_code: detail.swift_code || '',
              branch_name: detail.branch_name || '',
              address: detail.address || '',
              set_primary: detail.set_primary || false,
            }, { transaction: t });
          }
        }

      } catch (err) {
        console.error('❌ Error:', err);
      }
    }
    // Clean up IDs
    const cleanId = (id) => {
      if (!id || id === "undefined" || id === "null") return "";
      if (typeof id === 'string') return id;
      if (typeof id === 'object' && id !== null) {
        if (id.value) return String(id.value);
        if (id.id) return String(id.id);
      }
      return String(id);
    };



    // Handle file uploads
    const files = req.files || {};
    const updateData = {};
    const filesToDelete = [];

    // Add basic fields (only if they are provided)
    const basicFields = [
      'full_name', 'mobile', 'alt_mobile', 'email', 'gender',
      'post_code', 'present_address', 'working_area', 'vehicle_type',
    ];

    basicFields.forEach(field => {
      if (req.body[field] !== undefined && req.body[field] !== null) {
        updateData[field] = req.body[field];
      }
    });

    // Process each file field
    const fileFields = [
      'profile_photo',
    ];

    for (const field of fileFields) {
      if (files[field] && files[field][0]) {
        // Delete old file if exists
        if (rider[field]) {
          filesToDelete.push(rider[field]);
        }
        // Add new filename
        updateData[field] = files[field][0].filename;
      } else if (req.body[`remove_${field}`] === "true") {
        // Handle file removal if requested
        if (rider[field]) {
          filesToDelete.push(rider[field]);
        }
        updateData[field] = null;
      }
    }

    updateData.user_id = userId;

    // console.log('📤 Update data to save:', updateData);

    // Check mobile uniqueness if changing mobile
    if (updateData.mobile && updateData.mobile !== rider.mobile) {
      const existingMobile = await Rider.findOne({
        where: {
          mobile: updateData.mobile,
          id: { [Op.ne]: riderId }
        },
        transaction: t
      });

      if (existingMobile) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          error: "Mobile number already exists"
        });
      }
    }



    await rider.update(updateData, { transaction: t });

    await t.commit();

    // Delete old files after successful update
    filesToDelete.forEach(filename => {
      const filePath = path.join('uploads', filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    });

    // Fetch updated rider with relationships
    const updatedRider = await Rider.findByPk(riderId, {
      include: [
        {
          model: User,
          as: 'created_by',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Warehouse,
          as: 'warehouse',
          attributes: ['id', 'title', 'contact_person', 'phone']
        },
        {
          model: Country,
          as: 'country',
          attributes: ['id', 'name', 'code']
        },
        {
          model: State,
          as: 'state',
          attributes: ['id', 'name']
        },
        {
          model: City,
          as: 'city',
          attributes: ['id', 'name']
        }
      ]
    });

    res.json({
      success: true,
      message: "Rider updated successfully",
      data: updatedRider
    });

  } catch (err) {
    await t.rollback();

    console.error('Error updating rider:', err);

    // Clean up uploaded files if transaction fails
    if (req.files) {
      Object.values(req.files).forEach(fileArray => {
        fileArray.forEach(file => {
          const filePath = path.join('uploads', file.filename);
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        });
      });
    }

    res.status(500).json({
      success: false,
      error: err.message
    });
  }

})

router.put('/:id', uploadFiles, authMiddleware, async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id: userId } = req.user;
    const riderId = req.params.id;



    const user = await User.findByPk(userId, { transaction: t });
    if (!user) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "User not found"
      });
    }

    const rider = await Rider.findByPk(riderId, { transaction: t });
    if (!rider) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "Rider not found"
      });
    }

    // Parse form data
    let {
      full_name,
      mobile,
      alt_mobile,
      email,
      gender,
      dob,
      joining_date,
      license_expiry,
      country_id,
      state_id,
      city_id,
      post_code,
      present_address,
      working_area,
      warehouse_id,
      vehicle_type,
      vehicle_number,
      vehicle_brand,
      vehicle_model,
      vehicle_color,
      nid_number,
      driving_license,
      division_id,
      district_id,
      upazilla_id,
      union_id,
      status = "1"
    } = req.body;

    // console.log('📅 Dates received:', { dob, joining_date, license_expiry });

    // Clean up IDs
    const cleanId = (id) => {
      if (!id || id === "undefined" || id === "null") return "";
      if (typeof id === 'string') return id;
      if (typeof id === 'object' && id !== null) {
        if (id.value) return String(id.value);
        if (id.id) return String(id.id);
      }
      return String(id);
    };

    country_id = cleanId(country_id);
    state_id = cleanId(state_id);
    city_id = cleanId(city_id);
    warehouse_id = cleanId(warehouse_id);

    // Handle file uploads
    const files = req.files || {};
    const updateData = {};
    const filesToDelete = [];

    // Add basic fields (only if they are provided)
    const basicFields = [
      'full_name', 'mobile', 'alt_mobile', 'email', 'gender',
      'post_code', 'present_address', 'working_area', 'vehicle_type',
      'vehicle_number', 'vehicle_brand', 'vehicle_model', 'vehicle_color',
      'nid_number', 'driving_license', 'division_id', 'district_id',
      'upazilla_id', 'union_id', 'status'
    ];

    basicFields.forEach(field => {
      if (req.body[field] !== undefined && req.body[field] !== null) {
        updateData[field] = req.body[field];
      }
    });

    // Add cleaned IDs (only if they are provided)
    if (country_id !== undefined) updateData.country_id = country_id;
    if (state_id !== undefined) updateData.state_id = state_id;
    if (city_id !== undefined) updateData.city_id = city_id;
    if (warehouse_id !== undefined) updateData.warehouse_id = warehouse_id;

    // Handle dates safely
    const parseDateForUpdate = (dateValue) => {
      if (!dateValue || dateValue === "" || dateValue === "null" || dateValue === "undefined") {
        return null;
      }

      try {
        // If it's already a valid date string
        const date = new Date(dateValue);
        if (!isNaN(date.getTime())) {
          return date;
        }

        // Try YYYY-MM-DD format
        if (typeof dateValue === 'string') {
          const isoMatch = dateValue.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
          if (isoMatch) {
            const [_, year, month, day] = isoMatch;
            const parsedDate = new Date(year, month - 1, day);
            if (!isNaN(parsedDate.getTime())) {
              return parsedDate;
            }
          }
        }

        return null;
      } catch (error) {
        console.error('Date parsing error:', error);
        return null;
      }
    };

    // Parse and validate dates
    if (dob !== undefined) {
      const parsedDob = parseDateForUpdate(dob);
      if (parsedDob !== undefined) {
        updateData.dob = parsedDob;
      } else if (dob === "" || dob === null) {
        updateData.dob = null;
      }
    }

    if (joining_date !== undefined) {
      const parsedJoiningDate = parseDateForUpdate(joining_date);
      if (parsedJoiningDate !== undefined) {
        updateData.joining_date = parsedJoiningDate;
      } else if (joining_date === "" || joining_date === null) {
        updateData.joining_date = null;
      }
    }

    if (license_expiry !== undefined) {
      const parsedLicenseExpiry = parseDateForUpdate(license_expiry);
      if (parsedLicenseExpiry !== undefined) {
        updateData.license_expiry = parsedLicenseExpiry;
      } else if (license_expiry === "" || license_expiry === null) {
        updateData.license_expiry = null;
      }
    }

    // Clean email
    if (email !== undefined) {
      if (email === "" || email === null || email === "null") {
        updateData.email = null;
      } else {
        updateData.email = String(email).trim();
      }
    }

    // FIND USERS START

    const existingUser = await User.findOne({
      where: { email, id: { [Op.ne]: rider.rider_user_id } },
      transaction: t,
    });

    if (existingUser) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        error: "Email already exists"
      });
    }




    await User.update(
      {
        name: full_name,
        first_name: full_name,
        email,
        phone: mobile,
        address: present_address,
        status: status === 1 ? "active" : "inactive",
      },
      {
        where: { id: rider.rider_user_id },
        transaction: t,
      }
    );
    // FIND USERS END

    // Process each file field
    const fileFields = [
      'profile_photo',
      'nid_front',
      'nid_back',
      'license_image'
    ];

    for (const field of fileFields) {
      if (files[field] && files[field][0]) {
        // Delete old file if exists
        if (rider[field]) {
          filesToDelete.push(rider[field]);
        }
        // Add new filename
        updateData[field] = files[field][0].filename;
      } else if (req.body[`remove_${field}`] === "true") {
        // Handle file removal if requested
        if (rider[field]) {
          filesToDelete.push(rider[field]);
        }
        updateData[field] = null;
      }
    }

    updateData.user_id = userId;

    // console.log('📤 Update data to save:', updateData);

    // Check mobile uniqueness if changing mobile
    if (updateData.mobile && updateData.mobile !== rider.mobile) {
      const existingMobile = await Rider.findOne({
        where: {
          mobile: updateData.mobile,
          id: { [Op.ne]: riderId }
        },
        transaction: t
      });

      if (existingMobile) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          error: "Mobile number already exists"
        });
      }
    }

    // Check email uniqueness if changing email
    if (updateData.email && updateData.email !== rider.email) {
      const existingEmail = await Rider.findOne({
        where: {
          email: updateData.email,
          id: { [Op.ne]: riderId }
        },
        transaction: t
      });

      if (existingEmail) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          error: "Email already exists"
        });
      }
    }

    await rider.update(updateData, { transaction: t });

    await t.commit();

    // Delete old files after successful update
    filesToDelete.forEach(filename => {
      const filePath = path.join('uploads', filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    });

    // Fetch updated rider with relationships
    const updatedRider = await Rider.findByPk(riderId, {
      include: [
        {
          model: User,
          as: 'created_by',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Warehouse,
          as: 'warehouse',
          attributes: ['id', 'title', 'contact_person', 'phone']
        },
        {
          model: Country,
          as: 'country',
          attributes: ['id', 'name', 'code']
        },
        {
          model: State,
          as: 'state',
          attributes: ['id', 'name']
        },
        {
          model: City,
          as: 'city',
          attributes: ['id', 'name']
        }
      ]
    });

    res.json({
      success: true,
      message: "Rider updated successfully",
      data: updatedRider
    });

  } catch (err) {
    await t.rollback();

    console.error('Error updating rider:', err);

    // Clean up uploaded files if transaction fails
    if (req.files) {
      Object.values(req.files).forEach(fileArray => {
        fileArray.forEach(file => {
          const filePath = path.join('uploads', file.filename);
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        });
      });
    }

    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});


// GET riders for dropdown (active only)
router.get("/dropdown/list", authMiddleware, async (req, res) => {
  try {
    const riders = await Rider.findAll({
      where: { status: 1 },
      attributes: ['id', 'full_name', 'mobile', 'vehicle_number'],
      order: [['full_name', 'ASC']]
    });

    res.json({
      success: true,
      data: riders.map(rider => ({
        value: rider.id,
        label: `${rider.full_name} - ${rider.mobile}${rider.vehicle_number ? ` (${rider.vehicle_number})` : ''}`
      }))
    });
  } catch (err) {
    console.error('Error fetching riders dropdown:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

// GET warehouses for dropdown (active only)
router.get("/warehouses/dropdown", authMiddleware, async (req, res) => {
  try {
    // const warehouses = await Warehouse.findAll({
    //   where: { status: 1 },
    //   attributes: ['id', 'title', 'contact_person', 'phone', 'city_id'],
    //   include: [
    //     { 
    //       model: City, 
    //       as: 'city', 
    //       attributes: ['id', 'name'] 
    //     },
    //     { 
    //       model: State, 
    //       as: 'state', 
    //       attributes: ['id', 'name'] 
    //     },
    //     { 
    //       model: Country, 
    //       as: 'country', 
    //       attributes: ['id', 'name'] 
    //     }
    //   ],


    let whereConditionAdmin = {
      status: 1,
    };

    const warehouses = await Warehouse.findAll({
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
    });
    res.json({
      success: true,
      data: warehouses,
    });

    // res.json({
    //   success: true,
    //   data: warehouses.map(warehouse => ({
    //     value: warehouse.id,
    //     label: `${warehouse.title} - ${warehouse.contact_person} (${warehouse.city?.name || 'N/A'})`
    //   }))
    // });
  } catch (err) {
    console.error('Error fetching warehouses dropdown:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

// GET rider statistics
router.get("/stats/summary", authMiddleware, async (req, res) => {
  try {
    const totalRiders = await Rider.count();
    const activeRiders = await Rider.count({ where: { status: 1 } });
    const inactiveRiders = await Rider.count({ where: { status: 0 } });

    // Count by vehicle type
    const vehicleCounts = await Rider.findAll({
      attributes: ['vehicle_type', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
      group: ['vehicle_type'],
      raw: true
    });

    // Count by gender
    const genderCounts = await Rider.findAll({
      attributes: ['gender', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
      group: ['gender'],
      raw: true
    });

    // Count by warehouse
    const warehouseCounts = await Rider.findAll({
      attributes: ['warehouse_id', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
      include: [{ model: Warehouse, as: 'warehouse', attributes: ['title'] }],
      group: ['warehouse_id'],
      raw: true
    });

    res.json({
      success: true,
      data: {
        total: totalRiders,
        active: activeRiders,
        inactive: inactiveRiders,
        vehicle_counts: vehicleCounts,
        gender_counts: genderCounts,
        warehouse_counts: warehouseCounts.map(wc => ({
          warehouse: wc['warehouse.title'],
          count: wc.count
        }))
      }
    });
  } catch (err) {
    console.error('Error fetching rider stats:', err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

// DELETE rider
router.delete("/:id", authMiddleware, async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id: userId } = req.user;
    const riderId = req.params.id;

    const user = await User.findByPk(userId, { transaction: t });
    if (!user) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "User not found"
      });
    }

    const rider = await Rider.findByPk(riderId, { transaction: t });
    if (!rider) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "Rider not found"
      });
    }

    // Store file paths for deletion
    const filesToDelete = [
      rider.profile_photo,
      rider.nid_front,
      rider.nid_back,
      rider.license_image
    ].filter(Boolean);

    await rider.destroy({ transaction: t });

    await t.commit();

    // Delete associated files
    filesToDelete.forEach(filename => {
      const filePath = path.join('uploads', filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    });

    res.json({
      success: true,
      message: "Rider deleted successfully"
    });

  } catch (err) {
    await t.rollback();
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

router.get("/fetch/me-rider", authMiddleware, async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id: userId } = req.user;

    const user = await User.findByPk(userId, { transaction: t });
    if (!user) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        error: "User not found"
      });
    }

    const rider = await Rider.findOne({
      where: {
        rider_user_id: userId,
      },
      transaction: t
    });


    const pending_order = await OrderDetail.findAll({
      where: {
        rider_id: rider.id,
        delivery_type: "pickup",
        rider_assign_status: 1,
        pickup_status: "rider_assigned"
      },
      transaction: t
    });

    const received_order = await OrderDetail.findAll({
      where: {
        rider_id: rider.id,
        delivery_type: "pickup",
        rider_assign_status: 1,
        pickup_status: "received"
      },
      transaction: t
    });

    const complete = await OrderDetail.findAll({
      where: {
        rider_id: rider.id,
        delivery_type: "pickup",
        rider_assign_status: 1,
        pickup_status: "received",
        admin_pickup_status: "completed",
      },
      transaction: t
    });


    // product delivery 

    const today_delivery = await AssignDeliveryRider.count({
      where: {
        rider_id: rider.id,
        status: "delivered",
        created_at: {
          [Op.between]: [
            new Date(new Date().setHours(0, 0, 0, 0)),   // today start
            new Date(new Date().setHours(23, 59, 59, 999)) // today end
          ]
        }
      },
      transaction: t
    });

    const assigned = await AssignDeliveryRider.count({
      where: {
        rider_id: rider.id,
        status: "assigned",

      },
      transaction: t
    });

    const on_the_way = await AssignDeliveryRider.count({
      where: {
        rider_id: rider.id,
        status: "on_the_way",

      },
      transaction: t
    });


    const cancelled = await AssignDeliveryRider.count({
      where: {
        rider_id: rider.id,
        status: "cancelled",

      },
      transaction: t
    });

    const delivered = await AssignDeliveryRider.count({
      where: {
        rider_id: rider.id,
        status: "delivered",

      },
      transaction: t
    });


    await t.commit();
    res.json({
      success: true,
      data: rider,
      pending_order: pending_order,
      received_order: received_order,
      complete: complete,
      today_delivery: today_delivery,
      assigned: assigned,
      on_the_way: on_the_way,
      delivered: delivered,
      cancelled: cancelled,
      userId: userId,
      message: "Rider deleted successfully"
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