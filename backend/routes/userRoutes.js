import express from "express";
import bcrypt from "bcryptjs";
import path from "path";
import multer from "multer";
import { Op } from "sequelize";
import User from "../models/user.js";
import models from "../models/index.js";
const { Shop, Seller, Union, Upazilla, District, Division, BankDetail, Address, Wishlist, Order, State, City, Country, Coupon,
  CouponUsage, Role } = models;
import { sequelize } from "../config/db.js";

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

// Get all users
router.get('/', async (req, res) => {
  try {
    const users = await User.findAll();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new user
router.post('/', async (req, res) => {
  try {
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash("defaultPassword123", saltRounds);
    const user = await User.create(
      {
        name: req.body.name,
        lang: req.body?.lang || "en",
        email: req.body.email,
        password: hashedPassword,
        phone: req.body.phone,
        union_id: req.body.union_id,
        upazilla_id: req.body.upazilla_id,
        district_id: req.body.district_id,
        division_id: req.body.division_id,
      }
    );
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get user by id
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findOne({
      where: { id: req.params.id },
      include: [
        {
          model: Address, as: 'addresses',
          include: [
            { model: Division, as: "division" },
            { model: District, as: "district" },
            { model: Upazilla, as: "upazilla" },
            { model: Union, as: "union" },
          ]
        },
        {
          model: Seller, as: 'seller',
          include: [
            { model: Division, as: "division" },
            { model: District, as: "district" },
            { model: Upazilla, as: "upazilla" },
            { model: Union, as: "union" },
          ]
        },
        { model: BankDetail, as: 'bank_details' },
        { model: Shop, as: 'shop' },
      ],
    });

    if (!user) return res.status(404).json({ message: 'No data found' });
    const divisionData = await Division.findAll();
    const businessDistrictData = await District.findAll({ where: { division_id: user?.seller?.division_id || 0 } });
    const businessUpazillaData = await Upazilla.findAll({ where: { district_id: user?.seller?.district_id || 0 } });
    const businessUnionData = await Union.findAll({ where: { upazilla_id: user?.seller?.upazilla_id || 0 } });

    const warehouseAddress = user?.addresses?.find(address => address?.type === "warehouse");
    const returnAddress = user?.addresses?.find(address => address?.type === "return");

    const warehouseDistrictData = await District.findAll({ where: { division_id: warehouseAddress?.division_id || 0 } });
    const warehouseUpazillaData = await Upazilla.findAll({ where: { district_id: warehouseAddress?.district_id || 0 } });
    const warehouseUnionData = await Union.findAll({ where: { upazilla_id: warehouseAddress?.upazilla_id || 0 } });

    const returnDistrictData = await District.findAll({ where: { division_id: returnAddress?.division_id || 0 } });
    const returnUpazillaData = await Upazilla.findAll({ where: { district_id: returnAddress?.district_id || 0 } });
    const returnUnionData = await Union.findAll({ where: { upazilla_id: returnAddress?.upazilla_id || 0 } });



    res.json({
      "user": user,
      "divisionData": divisionData,
      "businessDistrictData": businessDistrictData,
      "businessUpazillaData": businessUpazillaData,
      "businessUnionData": businessUnionData,
      "warehouseDistrictData": warehouseDistrictData,
      "warehouseUpazillaData": warehouseUpazillaData,
      "warehouseUnionData": warehouseUnionData,
      "returnDistrictData": returnDistrictData,
      "returnUpazillaData": returnUpazillaData,
      "returnUnionData": returnUnionData,
    });
    // res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/customer/list', async (req, res) => {
  try {
    const { search, page = "1", per_page = "10", start_date, end_date } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);
    // Base condition: status = 0
    let whereCondition = { user_type: "customer" };

    if (search && search.trim() !== "") {
      whereCondition.name = { [Op.like]: `%${search}%` };
    }

    if (start_date && end_date) {
      whereCondition.created_at = { [Op.between]: [start_date, end_date] };
    }

    const users = await User.findAll({
      where: whereCondition,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],


    });
    const total = await User.count({ where: whereCondition });
    res.json({
      data: users,
      total,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/customer/:id', async (req, res) => {
  try {
    const user = await User.findOne({
      where: { id: req.params.id },
      include: [
        {
          model: Address, as: 'addresses',
          include: [
            { model: Division, as: "division" },
            { model: District, as: "district" },
            { model: Upazilla, as: "upazilla" },
            { model: Union, as: "union" },
          ]
        },
        { model: Wishlist, as: "wishlists" }

      ],
    });
    if (!user) return res.status(404).json({ message: 'No data found' });

    const wishlists = await Wishlist.count({ where: { user_id: req.params.id } });
    const orderCounts = await Order.findAll({
      where: {
        user_id: req.params.id
      },
      attributes: [
        'delivery_status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['delivery_status'],
      raw: true
    });


    const statusCounts = {};
    orderCounts.forEach(item => {
      statusCounts[item.delivery_status] = parseInt(item.count);
    });

    res.json({
      "user": user,
      "wishlists": wishlists,
      "pending": statusCounts.pending || 0,
      "processing": statusCounts.processing || 0,
      "return": statusCounts.return || 0,
      "in_courier": statusCounts.in_courier || 0,
      "delivered": statusCounts.delivered || 0,
      "cancelled": statusCounts.cancelled || 0,
    });
    // res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update user
router.put("/:id", upload.any(), async (req, res) => {
  // console.log(req.body)
  // return res.status(500).json(req.body)
  const t = await sequelize.transaction();


  try {
    const { id: loggedInId } = req.user;
    const targetId = req.params.id;

    // 1️⃣ Verify logged-in user
    const user = await User.findByPk(loggedInId);
    if (!user) {
      await t.rollback();
      return res.status(404).json({ error: "User not found" });
    }

    // 2️⃣ Target user to update
    const targetUser = await User.findByPk(targetId);
    if (!targetUser) {
      await t.rollback();
      return res.status(404).json({ error: "Target user not found" });
    }

    // 3️⃣ Permission check
    if (user.user_type !== "admin" && targetUser.id !== user.id) {
      await t.rollback();
      return res
        .status(403)
        .json({ error: "Forbidden: You cannot edit this user" });
    }

    // 4️⃣ Update User
    const { first_name, last_name, phone, address } = req.body;
    const full_name = `${first_name || ""} ${last_name || ""}`.trim();

    const avatar = req.files?.find(f => f.fieldname === "photo")?.filename || user.avatar;

    await targetUser.update(
      { first_name, last_name, full_name, phone, address, photo: avatar },
      { transaction: t }
    );

    // 5️⃣ Update or create Shop
    const { shop_name } = req.body;
    if (shop_name || address) {
      const shop = await Shop.findOne({ where: { user_id: targetUser.id } });
      if (shop) {
        await shop.update({ name: shop_name, address, phone }, { transaction: t });
      } else {
        await Shop.create(
          { user_id: targetUser.id, name: shop_name, address },
          { transaction: t }
        );
      }
    }

    // 6️⃣ Update or create Seller
    const {
      business_name,
      business_type,
      licence_number,
      tax_number,
      nid,
      vat,
      seller_address,
      division_id,
      district_id,
      upazilla_id,
      union_id,
    } = req.body;

    const sellerData = {
      user_id: targetUser.id,
      business_name,
      business_type,
      licence_number,
      tax_number,
      nid,
      vat,
      address: seller_address,
      division_id,
      district_id,
      upazilla_id,
      union_id,
    };

    const seller = await Seller.findOne({ where: { user_id: targetUser.id } });
    if (seller) {
      await seller.update(sellerData, { transaction: t });
    } else {
      await Seller.create(sellerData, { transaction: t });
    }

    // 7️⃣ Bank Details: Delete old, insert new, return error if duplicate
    const { bank_details } = req.body;
    if (Array.isArray(bank_details) && bank_details.length) {
      // 1️⃣ Delete all previous bank accounts for this user
      await BankDetail.destroy({
        where: { user_id: targetUser.id },
        transaction: t,
      });

      // 2️⃣ Track account numbers in this request
      const accountSet = new Set();

      for (const bank of bank_details) {
        const {
          bank_name,
          account_holder_name,
          account_no,
          routing_no,
          swift_code,
          bank_address,
          set_primary,

        } = bank;

        if (!account_no) continue; // skip if missing account number

        // 🔴 Duplicate in same request
        if (accountSet.has(account_no)) {
          await t.rollback();
          return res.status(400).json({
            error: `Duplicate account number in request: ${account_no}`,
          });
        }

        accountSet.add(account_no);

        // 🔍 Check if account_no exists in DB
        const existingBank = await BankDetail.findOne({
          where: { account_no },
          transaction: t,
        });
        if (existingBank) {
          await t.rollback();
          return res.status(400).json({
            error: `Bank account number ${account_no} already exists in the database`,
          });
        }

        // ✅ Create new bank record
        await BankDetail.create(
          {
            user_id: targetUser.id,
            bank_name,
            account_holder_name,
            account_no,
            routing_no,
            swift_code,
            address: bank_address,
            set_primary,
            branch_name: "N"
          },
          { transaction: t }
        );
      }
    }

    const { addresses } = req.body;
    if (Array.isArray(addresses) && addresses.length) {
      for (const addr of addresses) {
        const {
          name,
          contact_person,
          type,
          phone,
          division_id,
          district_id,
          upazilla_id,
          union_id,
          address
        } = addr;

        if (!type) continue; // skip if type not provided

        // 1️⃣ Check if address of this type already exists for the user
        const existingAddress = await Address.findOne({
          where: { user_id: targetUser.id, type },
          transaction: t,
        });

        if (existingAddress) {
          // 2️⃣ Update existing address
          await existingAddress.update(
            {
              shipping_name: name,
              contact_person,
              phone,
              division_id,
              district_id,
              upazilla_id,
              union_id,
              address
            },
            { transaction: t }
          );
        } else {
          // 3️⃣ Create new address
          await Address.create(
            {
              user_id: targetUser.id,
              shipping_name: name,
              contact_person,
              type,
              phone,
              division_id,
              district_id,
              upazilla_id,
              union_id,
              address
            },
            { transaction: t }
          );
        }
      }
    }



    // 8️⃣ Commit transaction
    await t.commit();
    res.json({ message: "User profile & related info updated successfully" });

  } catch (err) {
    await t.rollback();
    console.error("Update error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Delete user

router.put('/address/:id/make-default', async (req, res) => {
  try {
    const user_id = req.user.id;
    const pk_id = req.params.id;

    // 1️⃣ Set all addresses of this user to set_default = 0
    await Address.update(
      { set_default: 0 },
      { where: { user_id } }
    );

    // 2️⃣ Set the selected address to set_default = 1
    const [updatedRows] = await Address.update(
      { set_default: 1 },
      { where: { id: pk_id, user_id } }
    );

    if (updatedRows === 0) {
      return res.status(404).json({
        success: false,
        status: 404,
        message: "Address not found",
      });
    }

    res.json({
      success: true,
      status: 200,
      message: "Address set as default successfully",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      status: 500,
      message: "Something went wrong",
      error: err.message,
    });
  }
});


router.put("/customer/shipping/address/edit/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const {
      address,
      first_name,
      last_name,
      phone,
      postal_code,
      country_id,
      state_id,
      city_id
    } = req.body;


    const existingAddress = await Address.findOne({
      where: {
        id: id,
        user_id: req.user.id,
      },
    });

    if (!existingAddress) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }


    const isDuplicateAddress = await Address.findOne({
      where: {
        user_id: req.user.id,
        phone: phone,
        postal_code: postal_code,
        country_id: country_id,
        state_id: state_id,
        city_id: city_id,
        id: { [Op.ne]: id }
      },
    });

    if (isDuplicateAddress) {
      return res.status(400).json({
        success: false,
        message: "This address already exists",
      });
    }

    // Update the address
    await Address.update(
      {
        shipping_name: `${first_name} ${last_name}`,
        phone: phone || null,
        address: address,
        postal_code: postal_code,
        country_id: country_id,
        state_id: state_id,
        city_id: city_id,
      },
      {
        where: {
          id: id,
          user_id: req.user.id,
        },
      }
    );

    return res.status(200).json({
      success: true,
      message: "Address updated successfully",
    });
  } catch (error) {
    console.error("Error updating address:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while updating address",
      error: error.message,
    });
  }
});

router.put("/customer/address/edit/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const {
      address,
      first_name,
      last_name,
      phone,
      division_id,
      district_id,
      upazilla_id,
      union_id,
    } = req.body;


    const existingAddress = await Address.findOne({
      where: {
        id: id,
        user_id: req.user.id,
      },
    });

    if (!existingAddress) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }


    const isDuplicateAddress = await Address.findOne({
      where: {
        user_id: req.user.id,
        phone: phone,
        division_id: division_id,
        district_id: district_id,
        upazilla_id: upazilla_id,
        union_id: union_id,
        id: { [Op.ne]: id }
      },
    });

    if (isDuplicateAddress) {
      return res.status(400).json({
        success: false,
        message: "This address already exists",
      });
    }

    // Update the address
    await Address.update(
      {
        shipping_name: `${first_name} ${last_name}`,
        phone: phone || null,
        address: address,
        division_id: division_id,
        district_id: district_id,
        upazilla_id: upazilla_id,
        union_id: union_id,
      },
      {
        where: {
          id: id,
          user_id: req.user.id,
        },
      }
    );

    return res.status(200).json({
      success: true,
      message: "Address updated successfully",
    });
  } catch (error) {
    console.error("Error updating address:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while updating address",
      error: error.message,
    });
  }
});

router.delete('/customer/address/:id', async (req, res) => {
  try {
    const userId = req.user.id;
    const address = await Address.findOne({
      where: {
        id: req.params.id,
        user_id: userId, // 🔐 ownership check
      },
    });

    if (!address) {
      return res.status(404).json({
        error: 'Address not found or not authorized',
      });
    }

    await address.destroy();
    // const address = await Address.findByPk(req.params.id);
    // if (!address) return res.status(404).json({ error: 'Address not found' });
    // await address.destroy();
    res.json({ message: 'Address deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    await user.destroy();
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/customer/change-password', async (req, res) => {

  const { id: loggedInId } = req.user;
  const { password } = req.body;

  if (!password) {
    return res.status(400).json({ error: "Password field required" });
  }

  const targetUser = await User.findByPk(loggedInId);
  if (!targetUser) {
    await t.rollback();
    return res.status(404).json({ error: "Acount not found" });
  }


  if (loggedInId !== targetUser.id) {
    await t.rollback();
    return res
      .status(403)
      .json({ error: "Forbidden: You cannot edit" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const updatedData = { password: hashedPassword }

  await targetUser.update(updatedData);

  res.json({
    success: true,
    status: 200,
    message: "Password updated successfully",
    user_data: targetUser,
  });

});

router.get("/customer/fetch/address", async (req, res) => {
  try {
    const address = await Address.findAll({
      where: {
        user_id: req.user.id,
      },
      include: [
        { model: Country, as: "country" },
        { model: City, as: "city" },
        { model: State, as: "state" },
      ],
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      data: address,
    });
  } catch (error) {
    console.error("Error fetching address:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch address",
      error: error.message,
    });
  }
});


router.post(
  "/customer/store/address",
  upload.none(),
  async (req, res) => {
    const {
      id,           // optional: if exists, try update
      name,
      phone,
      country_id,
      state_id,
      city_id,
      postal_code,
      address: street,
    } = req.body;

    const errors = [];

    if (!name) errors.push({ field: "name", message: "Name is required" });
    if (!phone) errors.push({ field: "phone", message: "Phone is required" });
    if (!country_id || isNaN(country_id)) errors.push({ field: "country_id", message: "Country is required" });
    if (!state_id || isNaN(state_id)) errors.push({ field: "state_id", message: "State is required" });
    if (!city_id || isNaN(city_id)) errors.push({ field: "city_id", message: "City is required" });
    if (!postal_code) errors.push({ field: "postal_code", message: "Postal code is required" });
    if (!street) errors.push({ field: "address", message: "Address is required" });

    if (errors.length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    try {
      let addressRecord;

      if (id) {
        // Try to find existing address
        addressRecord = await Address.findOne({
          where: { id, user_id: req.user.id },
        });
      }

      if (addressRecord) {
        // Update existing address
        await addressRecord.update({
          shipping_name: name,
          phone,
          country_id,
          state_id,
          city_id,
          postal_code,
          address: street,
        });
      } else {
        // Create new address
        addressRecord = await Address.create({
          user_id: req.user.id,
          shipping_name: name,
          phone,
          country_id,
          state_id,
          city_id,
          postal_code,
          address: street,
        });
      }

      // Fetch full address with relations
      const fullAddress = await Address.findOne({
        where: { id: addressRecord.id },
        include: [
          { model: Country, as: "country" },
          { model: State, as: "state" },
          { model: City, as: "city" },
        ],
      });

      return res.status(200).json({
        success: true,
        data: fullAddress,
        message: id ? "Address updated successfully" : "Address created successfully",
      });
    } catch (error) {
      console.error("Error saving address:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to save address",
        error: error.message,
      });
    }
  }
);


router.get("/customer/get-address", async (req, res) => {
  try {
    const address = await Address.findAll({
      where: {
        user_id: req.user.id,
      },
      include: [
        { model: Division, as: "division" },
        { model: District, as: "district" },
        { model: Upazilla, as: "upazilla" },
        { model: Union, as: "union" },
      ],
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      data: address,
    });
  } catch (error) {
    console.error("Error fetching address:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch address",
      error: error.message,
    });
  }
});


router.post("/customer/shipping-address", async (req, res) => {
  try {
    const {
      address,
      first_name,
      last_name,
      phone,
      division_id,
      district_id,
      upazilla_id,
      union_id,

    } = req.body;

    const isExistAddress = await Address.findOne({
      where: {
        user_id: req.user.id,
        phone: phone,
        division_id: division_id,
        district_id: district_id,
        upazilla_id: upazilla_id,
        union_id: union_id,
      },
    });

    if (!isExistAddress) {

      await Address.create({
        user_id: req.user.id,
        shipping_name: `${first_name} ${last_name}`,
        phone: phone || null,
        address: address,
        division_id: division_id,
        district_id: district_id,
        upazilla_id: upazilla_id,
        union_id: union_id,

      });

      return res.status(200).json({
        success: true,
        message: "Address added successfully",
      });
    } else {

      return res.status(400).json({
        success: false,
        message: "This address already exists",
      });
    }
  } catch (error) {
    console.error("Error adding address:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while adding address",
      error: error.message,
    });
  }
});


router.post("/customer/shipping-address/add", async (req, res) => {
  try {
    const {
      address,
      first_name,
      last_name,
      phone,
      postal_code,
      country_id,
      state_id,
      city_id
    } = req.body;

    const isExistAddress = await Address.findOne({
      where: {
        user_id: req.user.id,
        phone: phone,
        country_id: country_id,
        state_id: state_id,
        city_id: city_id,
      },
    });

    if (!isExistAddress) {

      await Address.create({
        user_id: req.user.id,
        shipping_name: `${first_name} ${last_name}`,
        phone: phone || null,
        address: address,
        country_id: country_id,
        state_id: state_id,
        city_id: city_id,
        postal_code: postal_code,

      });

      return res.status(200).json({
        success: true,
        message: "Address added successfully",
      });
    } else {

      return res.status(400).json({
        success: false,
        message: "This address already exists",
      });
    }
  } catch (error) {
    console.error("Error adding address:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while adding address",
      error: error.message,
    });
  }
});


router.post('/customer', upload.single("photo"), async (req, res) => {

  // return res.json(req.file);

  const { id: loggedInId } = req.user;
  const { first_name, last_name, phone } = req.body;

  if (!first_name || !last_name || !phone) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const name = `${first_name} ${last_name}`;


  const targetUser = await User.findByPk(loggedInId);
  if (!targetUser) {
    await t.rollback();
    return res.status(404).json({ error: "Acount not found" });
  }


  if (loggedInId !== targetUser.id) {
    await t.rollback();
    return res
      .status(403)
      .json({ error: "Forbidden: You cannot edit" });
  }


  const updatedData = { first_name, last_name, phone, name }
  // updatedData.password  =hashedPassword;

  if (req.file) {
    updatedData.photo = req.file.filename;
  } else if (req.body.photoPreview) {
    updatedData.photo = targetUser.photo;
  }

  // update user

  await targetUser.update(updatedData);


  // Send the same data back to check what you received
  res.json({
    success: true,
    status: 200,
    message: "Updated data successfully",
    user_data: targetUser,
  });

});

router.post('/find/:type', async (req, res) => {
  try {
    const users = await User.findAll({
      where: { user_type: req.params.type, status: "active" }
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/me', async (req, res) => {
  // req.user.id
  try {
    const user = await User.findOne({
      where: { id: req.user?.id || 0 },
      include: [
        {
          model: Address, as: 'addresses',
          include: [
            { model: Division, as: "division" },
            { model: District, as: "district" },
            { model: Upazilla, as: "upazilla" },
            { model: Union, as: "union" },
          ]
        },
        {
          model: Seller, as: 'seller',
          include: [
            { model: Division, as: "division" },
            { model: District, as: "district" },
            { model: Upazilla, as: "upazilla" },
            { model: Union, as: "union" },
          ]
        },
        { model: BankDetail, as: 'bank_details' },
        { model: Shop, as: 'shop' },
      ],
      // logging: console.log
    });

    const wishlists = await Wishlist.count({ where: { user_id: req.user?.id } });
    const orderCounts = await Order.findAll({
      where: {
        user_id: req.user.id
      },
      attributes: [
        'delivery_status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['delivery_status'],
      raw: true
    });


    const statusCounts = {};
    orderCounts.forEach(item => {
      statusCounts[item.delivery_status] = parseInt(item.count);
    });



    if (!user) return res.status(404).json({ message: 'No data found' });
    const divisionData = await Division.findAll();
    const businessDistrictData = await District.findAll({ where: { division_id: user?.seller?.division_id || 0 } });
    const businessUpazillaData = await Upazilla.findAll({ where: { district_id: user?.seller?.district_id || 0 } });
    const businessUnionData = await Union.findAll({ where: { upazilla_id: user?.seller?.upazilla_id || 0 } });

    const warehouseAddress = user?.addresses?.find(address => address?.type === "warehouse");
    const returnAddress = user?.addresses?.find(address => address?.type === "return");

    const warehouseDistrictData = await District.findAll({ where: { division_id: warehouseAddress?.division_id || 0 } });
    const warehouseUpazillaData = await Upazilla.findAll({ where: { district_id: warehouseAddress?.district_id || 0 } });
    const warehouseUnionData = await Union.findAll({ where: { upazilla_id: warehouseAddress?.upazilla_id || 0 } });

    const returnDistrictData = await District.findAll({ where: { division_id: returnAddress?.division_id || 0 } });
    const returnUpazillaData = await Upazilla.findAll({ where: { district_id: returnAddress?.district_id || 0 } });
    const returnUnionData = await Union.findAll({ where: { upazilla_id: returnAddress?.upazilla_id || 0 } });



    res.json({
      "user": user,
      "divisionData": divisionData,
      "businessDistrictData": businessDistrictData,
      "businessUpazillaData": businessUpazillaData,
      "businessUnionData": businessUnionData,
      "warehouseDistrictData": warehouseDistrictData,
      "warehouseUpazillaData": warehouseUpazillaData,
      "warehouseUnionData": warehouseUnionData,
      "returnDistrictData": returnDistrictData,
      "returnUpazillaData": returnUpazillaData,
      "returnUnionData": returnUnionData,
      "wishlists": wishlists,
      "pending": statusCounts.pending || 0,
      "processing": statusCounts.processing || 0,
      "return": statusCounts.return || 0,
      "in_courier": statusCounts.in_courier || 0,
      "delivered": statusCounts.delivered || 0,
      "cancelled": statusCounts.cancelled || 0,
    });
  } catch (error) {
    console.error("ME ROUTE ERROR:", error.message);
    console.error(error.original || error);
    return res.status(500).json({ message: "Internal server error" });
  }

});

router.get('/employee/list', async (req, res) => {
  try {
    const { search, page = "1", per_page = "10", start_date, end_date } = req.query;

    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    const whereCondition = {
      user_type: "employee",
      status: "active",
    };

    if (search && search.trim() !== "") {
      whereCondition[Op.or] = [
        { first_name: { [Op.like]: `%${search}%` } },
        { last_name: { [Op.like]: `%${search}%` } },
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }

    const { count, rows } = await User.findAndCountAll({
      where: whereCondition,
      include: { model: Role, as: "role" },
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


router.post('/employee/store', upload.none(), async (req, res) => {
  try {
    const { first_name, last_name, email, phone, address, role_id, password } = req.body;

    // 1️⃣ Check required fields
    const missingFields = [];
    if (!first_name) missingFields.push("first_name");
    if (!last_name) missingFields.push("last_name");
    if (!email) missingFields.push("email");
    if (!password) missingFields.push("password");
    if (!phone) missingFields.push("phone");
    if (!address) missingFields.push("address");
    if (!role_id) missingFields.push("role_id");

    if (missingFields.length > 0) {
      return res.status(400).json({
        error: `Please provide: ${missingFields.join(", ")}`
      });
    }

    // 2️⃣ Check if email already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // 3️⃣ Store the new user
    const newUser = await User.create({
      first_name,
      last_name,
      name: `${first_name} ${last_name}`,
      email,
      phone,
      address,
      password: hashedPassword,
      role_id,
      user_type: "employee",  // optional, if you have a user_type column
      status: "active",       // optional default
      member_id:1,
      membership_id:1,
      company_id:2,
    });

    return res.status(201).json({
      message: "Employee created successfully",
      user: newUser
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/employee/:id', async (req, res) => {
  try {
    const user = await User.findOne({
      where: { id: req.params.id, user_type: "employee", status: "active" },
    });
    if (!user) return res.status(404).json({ message: 'No data found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/employee/:id', upload.none(), async (req, res) => {
  try {
    const { id } = req.params;
    const { first_name, last_name, email, phone, address, role_id, password } = req.body;

    const missingFields = [];
    if (!first_name) missingFields.push("first_name");
    if (!last_name) missingFields.push("last_name");
    if (!email) missingFields.push("email");
    if (!phone) missingFields.push("phone");
    if (!address) missingFields.push("address");
    if (!role_id) missingFields.push("role_id");

    if (missingFields.length > 0) {
      return res.status(400).json({
        error: `Please provide: ${missingFields.join(", ")}`
      });
    }

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: "Employee not found" });
    }

    const emailExists = await User.findOne({
      where: {
        email,
        id: { [Op.ne]: id }
      }
    });

    if (emailExists) {
      return res.status(400).json({ error: "Email already exists" });
    }

    // 4️⃣ Prepare update data
    let updateData = {
      first_name,
      last_name,
      name: `${first_name} ${last_name}`,
      email,
      phone,
      address,
      role_id,
    };

    // 5️⃣ If password provided → hash and update
    if (password && password.trim() !== "") {
      const hashedPassword = await bcrypt.hash(password, 10);
      updateData.password = hashedPassword;
    }

    await user.update(updateData);

    return res.status(200).json({
      message: "Employee updated successfully",
      user
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.put('/coupon/:code/apply', async (req, res) => {
  try {
    const userId = req.user?.id || null;
    const { cart_items } = req.body;
    const couponCode = req.params.code;

    // Validate cart_items
    if (!cart_items || !Array.isArray(cart_items)) {
      return res.status(400).json({
        error: 'Cart items are required and must be an array',
        message: 'Please add items to cart first'
      });
    }

    // Find coupon
    const data = await Coupon.findOne({
      where: { code: couponCode, status: 1 }
    });

    if (!data) {
      return res.status(404).json({
        error: 'Coupon not found',
        message: 'Invalid coupon code'
      });
    }

    // Check if user has already used this coupon
    let check_coupon_use = null;
    if (userId) {
      check_coupon_use = await CouponUsage.findOne({
        where: { user_id: userId, coupon_id: data.id }
      });

      // Check coupon usage early
      if (check_coupon_use) {
        return res.status(400).json({
          error: 'Coupon already used',
          message: 'This coupon has already been used',
          check_coupon_use: true
        });
      }
    }

    const coupon = data.toJSON();

    // Check coupon validity (dates)
    const now = Math.floor(Date.now() / 1000);

    // For debugging - log dates in readable format
    const startDate = new Date(coupon.start_date * 1000);
    const endDate = new Date(coupon.end_date * 1000);
    const currentDate = new Date(now * 1000);

    console.log({
      nowTimestamp: now,
      startTimestamp: coupon.start_date,
      endTimestamp: coupon.end_date,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      currentDate: currentDate.toISOString()
    });

    // Check if coupon is not active yet
    if (now < coupon.start_date) {
      return res.status(400).json({
        error: 'Coupon is not active yet',
        message: `This coupon will be active from ${startDate.toLocaleDateString()}`,
        start_date: coupon.start_date
      });
    }

    // FIXED: Allow coupon to be valid throughout the entire end date
    // Add 86399 seconds (23:59:59) to end date to cover the entire day
    const endOfDayTimestamp = coupon.end_date + 86399;

    if (now > endOfDayTimestamp) {
      return res.status(400).json({
        error: 'Coupon has expired',
        message: `This coupon expired on ${endDate.toLocaleDateString()}`,
        end_date: coupon.end_date
      });
    }

    // Parse JSON arrays from database
    let productIdsArray = [];
    let categoryIdsArray = [];
    let brandIdsArray = [];
    let customeUsersArray = [];

    try {
      productIdsArray = coupon.product_ids ? JSON.parse(coupon.product_ids) : [];
      categoryIdsArray = coupon.category_ids ? JSON.parse(coupon.category_ids) : [];
      brandIdsArray = coupon.brand_ids ? JSON.parse(coupon.brand_ids) : [];
      customeUsersArray = coupon.custome_users ? JSON.parse(coupon.custome_users) : [];
    } catch (err) {
      console.error("Error parsing coupon arrays:", err);
    }

    // Check coupon applicability based on type
    let applicable = true;
    let applicableItems = [];
    let errorMessage = '';

    switch (coupon.type) {
      case 'all':
        applicableItems = cart_items;
        break;

      case 'specific_user':
        if (userId && customeUsersArray.length > 0) {
          if (!customeUsersArray.includes(userId.toString())) {
            applicable = false;
            errorMessage = 'This coupon is only for specific users';
          } else {
            applicableItems = cart_items;
          }
        } else if (!userId) {
          applicable = false;
          errorMessage = 'Please login to use this coupon';
        }
        break;

      case 'product_base':
        if (productIdsArray.length > 0) {
          applicableItems = cart_items.filter(item =>
            productIdsArray.includes(item.product_id?.toString())
          );

          if (applicableItems.length === 0) {
            applicable = false;
            errorMessage = 'Coupon is not applicable to any products in your cart';
          }
        } else {
          applicableItems = cart_items;
        }
        break;

      case 'category_base':
        if (categoryIdsArray.length > 0) {
          applicableItems = cart_items.filter(item =>
            categoryIdsArray.includes(item.category_id?.toString())
          );

          if (applicableItems.length === 0) {
            applicable = false;
            errorMessage = 'Coupon is not applicable to any categories in your cart';
          }
        } else {
          applicableItems = cart_items;
        }
        break;

      case 'brand_base':
        if (brandIdsArray.length > 0) {
          applicableItems = cart_items.filter(item =>
            brandIdsArray.includes(item.brand_id?.toString())
          );

          if (applicableItems.length === 0) {
            applicable = false;
            errorMessage = 'Coupon is not applicable to any brands in your cart';
          }
        } else {
          applicableItems = cart_items;
        }
        break;

      default:
        applicable = false;
        errorMessage = 'Invalid coupon type';
    }

    if (!applicable) {
      return res.status(400).json({
        error: errorMessage,
        message: errorMessage,
        applicable_items: applicableItems,
        check_coupon_use: check_coupon_use ? true : false
      });
    }

    // Calculate subtotal from APPLICABLE items only
    const applicableSubtotal = applicableItems.reduce((sum, item) => {
      return sum + (item.price * item.quantity);
    }, 0);

    // Calculate discount based on applicable subtotal
    let discountAmount = 0;
    if (coupon.discount_type === "flat") {
      discountAmount = parseFloat(coupon.discount);
    } else if (coupon.discount_type === "percent") {
      discountAmount = (applicableSubtotal * parseFloat(coupon.discount)) / 100;
    }

    // Apply maximum discount if exists
    if (coupon.max_discount && discountAmount > coupon.max_discount) {
      discountAmount = coupon.max_discount;
    }

    // Ensure discount doesn't exceed applicable subtotal
    if (discountAmount > applicableSubtotal) {
      discountAmount = applicableSubtotal;
    }

    // Format to 2 decimal places
    discountAmount = Math.round(discountAmount * 100) / 100;

    return res.status(200).json({
      id: coupon.id,
      code: coupon.code,
      type: coupon.type,
      discount: coupon.discount,
      discount_type: coupon.discount_type,
      discount_amount: discountAmount,
      start_date: coupon.start_date,
      end_date: coupon.end_date,
      status: coupon.status,
      details: coupon.details,
      check_coupon_use: check_coupon_use ? true : false,
      cart_items: cart_items,
      applicable_items: applicableItems,
      applicable_subtotal: applicableSubtotal,
      final_discount: discountAmount,
      user_id: userId,
      message: 'Coupon applied successfully'
    });

  } catch (err) {
    console.error("Coupon apply error:", err);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Something went wrong. Please try again.'
    });
  }
});




export default router;
