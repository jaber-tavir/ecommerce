

import express from "express";
import { Sequelize, Op } from "sequelize";

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sendEmail } from "../utils/email.js";
import SellerRequest from "../models/seller_request.js";
import models from "../models/index.js";
import { fileURLToPath } from "url";
import fs from "fs";
import path from "path";
import multer from "multer";
import { generateOrderCode } from "../utils/commonHelper.js";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const { Division, District, Upazilla, Union, User, State, Country, City, EmailTemplate, Setting, Shop, Role } = models;
const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET; // ideally put in .env
// Register

const upload = multer();
router.post('/vendor/register', async (req, res) => {
  try {
    const { first_name, last_name, phone, email, shop, address, country_id, state_id, city_id, postal_code, password } = req.body;

    const randNumber = await generateOrderCode();

    if (!first_name || !last_name || !phone || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const name = `${first_name} ${last_name}`;
    const user_type = "seller";
    const status = "inactive";
    const company_id = 2;
    const member_id = 1;
    const membership_id = 1;

    const existingUser = await User.findOne({
      where: {
        [Sequelize.Op.or]: [{ email }, { phone }]
      }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'Email or phone already exists' });
    }
    const newUser = await User.create({
      name,
      first_name,
      last_name,
      phone,
      email,
      password: hashedPassword,
      user_type,
      membership_id,
      member_id,
      company_id,
      status,
      remember_token: randNumber
    });

    const newShop = await Shop.create({
      user_id: newUser.id,
      name: shop,
      address: address,
      phone: phone,
      postal_code: postal_code,
      country_id: country_id,
      state_id: state_id,
      city_id: city_id,
    });


    let customerVerificationEmail = await EmailTemplate.findOne({ where: { receiver: "seller", identifier: "email_verification_seller" } });
    let customerEmail = customerVerificationEmail;

    const settings = await Setting.findAll({
      where: {
        type: {
          [Op.in]: [
            'site_name',
            'system_logo_black',
            'system_logo_white',
            'support_email'
          ]
        }
      }
    });

    // Convert array to object
    const settingsObject = {};
    settings.forEach(setting => {
      settingsObject[setting.type] = setting.value;
    });

    let settingInformation = settingsObject
    const verify_email_button = `<a href="${process.env.FRONT_DOMAIN}/user/email-confirmation/${randNumber}" style='padding:5px; backgroud:green'>Verify Email</a>`

    const htmlContent = (customerVerificationEmail?.default_text)
      .replace("[[seller_name]]", name)
      .replace("[[store_name]]", settingInformation?.site_name || "")
      .replace("[[verify_email_button]]", verify_email_button)
      .replace("[[admin_email]]", settingInformation?.support_email || "")
      .replace("[[store_name]]", settingInformation?.site_name || "");


    const subject = (customerVerificationEmail?.subject).replace("[[store_name]]", name);
    let htmlTemplate = fs.readFileSync(
      path.join(__dirname, "./../utils/template.html"),
      "utf8"
    );


    htmlTemplate = htmlTemplate
      .replace("[[APP_NAME]]", settingInformation?.site_name || "")
      .replace("[[APP_LOGO]]", `${process.env.DOMAIN}/uploads/${settingInformation?.system_logo_black}`)
      .replace("[[store_name]]", settingInformation?.site_name || "")
      .replace("[[content]]", htmlContent)

    let sentStatus = await sendEmail(email, subject, htmlTemplate);


    res.json({ message: 'Your account has been created successfully. Please check your email inbox for the verification link to activate your account.' });


    res.status(201).json({ message: 'Seller registered' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/seller/register', async (req, res) => {
  try {
    const { first_name, last_name, phone, email, shop: shop_name, address, union_id, upazilla_id, district_id, division_id } = req.body;
    const existingSeller = await SellerRequest.findOne({
      where: {
        [Sequelize.Op.or]: [{ email }, { phone }]
      }
    });
    const existingUser = await User.findOne({
      where: {
        [Sequelize.Op.or]: [{ email }, { phone }]
      }
    });

    if (existingSeller || existingUser) {
      return res.status(400).json({ error: 'Email or phone already exists' });
    }
    const data = await SellerRequest.create({ first_name, last_name, phone, email, shop_name, address, union_id, upazilla_id, district_id, division_id });
    res.status(201).json({ message: 'Seller registered' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



router.post('/customer/register', async (req, res) => {
  try {
    const { first_name, last_name, phone, email, password } = req.body;
    const randNumber = await generateOrderCode();

    if (!first_name || !last_name || !phone || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const name = `${first_name} ${last_name}`;
    const user_type = "customer";
    const status = "inactive";
    const company_id = 2;
    const member_id = 1;
    const membership_id = 1;

    const existingUser = await User.findOne({
      where: {
        [Sequelize.Op.or]: [{ email }, { phone }]
      }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'Email or phone already exists' });
    }
    const data = await User.create({
      name,
      first_name,
      last_name,
      phone,
      email,
      password: hashedPassword,
      user_type,
      membership_id,
      member_id,
      company_id,
      status,
      remember_token: randNumber
    });


    let customerVerificationEmail = await EmailTemplate.findOne({ where: { receiver: "customer", identifier: "email_verification_customer" } });
    let customerEmail = customerVerificationEmail;

    const settings = await Setting.findAll({
      where: {
        type: {
          [Op.in]: [
            'site_name',
            'system_logo_black',
            'system_logo_white',
            'support_email'
          ]
        }
      }
    });

    // Convert array to object
    const settingsObject = {};
    settings.forEach(setting => {
      settingsObject[setting.type] = setting.value;
    });

    let settingInformation = settingsObject
    const verify_email_button = `<a href="${process.env.FRONT_DOMAIN}/user/email-confirmation/${randNumber}" style='padding:5px; backgroud:green'>Verify Email</a>`

    const htmlContent = (customerVerificationEmail?.default_text)
      .replace("[[customer_name]]", name)
      .replace("[[store_name]]", settingInformation?.site_name || "")
      .replace("[[verify_email_button]]", verify_email_button)
      .replace("[[admin_email]]", settingInformation?.support_email || "")
      .replace("[[store_name]]", settingInformation?.site_name || "");


    const subject = (customerVerificationEmail?.subject).replace("[[store_name]]", name);
    let htmlTemplate = fs.readFileSync(
      path.join(__dirname, "./../utils/template.html"),
      "utf8"
    );


    htmlTemplate = htmlTemplate
      .replace("[[APP_NAME]]", settingInformation?.site_name || "")
      .replace("[[APP_LOGO]]", `${process.env.DOMAIN}/uploads/${settingInformation?.system_logo_black}`)
      .replace("[[store_name]]", settingInformation?.site_name || "")
      .replace("[[content]]", htmlContent)

    let sentStatus = await sendEmail(email, subject, htmlTemplate);


    res.json({ message: 'Your account has been created successfully. Please check your email inbox for the verification link to activate your account.' });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/email-verification/:token", async (req, res) => {
  try {
    const { token } = req.params;

    // Validate token exists
    if (!token) {
      return res.status(400).json({
        success: false,
        error: "Verification token is required"
      });
    }

    // Find user by verification token
    const user = await User.findOne({
      where: {
        remember_token: token,
        // Optionally check if token hasn't expired
        // remember_token_expires: { [Op.gt]: new Date() }
      }
    });

    // Check if user exists with this token
    if (!user) {
      return res.status(404).json({
        success: false,
        error: "Invalid or expired verification token"
      });
    }

    // Check if user is already verified
    if (user.status === "active") {
      return res.status(200).json({
        success: true,
        message: "Email is already verified",
        data: {
          email: user.email,
          status: user.status,
          type: user.user_type
        }
      });
    }

    // Update user status and clear token
    await user.update({
      status: "active", // Fixed typo: statue -> status
      email_verified_at: new Date(),
      remember_token: null, // Clear the token after verification
    });

    // Success response
    return res.status(200).json({
      success: true,
      message: "Email verified successfully",
      data: {
        email: user.email,
        name: user.name,
        status: "active",
        type: user.user_type
      }
    });

  } catch (err) {
    console.error("Email verification error:", err);
    return res.status(500).json({
      success: false,
      error: "Internal server error",
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});

// Login
router.post('/login', upload.none(), async (req, res) => {
  try {
    // console.log(req.body)
    const { email, password } = req.body;
    const xUserType = (req.headers['x-user-type'] || "").toLowerCase() || "";
    const whereCondition = { email, status: 'active' };
    if (xUserType) whereCondition.user_type = xUserType;

    // Find user with email AND not banned
    const user = await User.scope('withSecret').findOne({
      where: whereCondition,
    });

    // Check if user exists
    if (!user) return res.status(404).json({ error: 'User not found or banned' });

    // Check password
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: 'Invalid credentials' });

    // Generate JWT
    const token = jwt.sign({ id: user.id, email: user.email, user_type: user.user_type, member_id: user.member_id, company_id: user.company_id }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ message: 'Login successful', token, user: { id: user.id, phone: user.phone, name: user.name, email: user.email, user_type: user.user_type, photo: user.photo, avatar: user.photo, member_id: user.member_id, company_id: user.company_id, first_name: user.first_name, last_name: user.last_name } });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/get/countries', upload.none(), async (req, res) => {
  try {
    const data = await Country.findAll();
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/get/states', upload.none(), async (req, res) => {

  try {
    const { country_id } = req.body;
    const data = await State.findAll({
      where: { 'country_id': country_id },
      // include: { model: Division, as: 'division' }
      // include: { model: Upazilla, as: 'upazillas' }
    });
    res.json(data);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/get/cities', upload.none(), async (req, res) => {
  try {
    const { state_id } = req.body;
    const data = await City.findAll({
      where: { 'state_id': state_id },
      // include: { model: Division, as: 'division' }
      // include: { model: Upazilla, as: 'upazillas' }
    });
    res.json(data);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/get/divisions', async (req, res) => {
  try {
    const data = await Division.findAll();
    res.json(data);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/get/districts', async (req, res) => {
  try {
    const { division_id } = req.body;
    const data = await District.findAll({
      where: { 'division_id': division_id },
      // include: { model: Division, as: 'division' }
      // include: { model: Upazilla, as: 'upazillas' }
    });
    res.json(data);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});
router.post('/get/upazillas', async (req, res) => {
  try {
    const { district_id } = req.body;
    const data = await Upazilla.findAll({
      where: { 'district_id': district_id },
      // include: { model: Division, as: 'division' }
    });

    res.json(data);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/get/unions', async (req, res) => {
  try {
    const { upazilla_id } = req.body;
    const data = await Union.findAll({
      where: { 'upazilla_id': upazilla_id },
      // include: { model: Division, as: 'division' }
    });

    res.json(data);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/protected', async (req, res) => {
  const authHeader = req?.headers?.authorization || "";
  const xUserType = (req?.headers['x-user-type'] || "").toLowerCase(); // normalize

  if (!authHeader || !xUserType)
    return res.status(401).json({ message: "No token or user type" });

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    // Check if token user_type matches header
    if (decoded && decoded.user_type.toLowerCase() === xUserType) {
      return res.json({ valid: true, user: decoded });
    }

    // If user_type mismatch
    return res.status(401).json({ valid: false, message: "Invalid token or user type" });

  } catch (error) {
    return res.status(401).json({ valid: false, message: "Invalid token" });
  }
});

router.get('/roles', async (req, res) => {
  try {
    const roles = await Role.findAll({
      where: {
        id: {
          [Op.ne]: 1, // "not equal to 1"
        },
      },
    });
    res.json(roles);
  } catch (error) {
    res.status(500).json({ error: err.message });
  }
});




export default router;
