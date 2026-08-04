import express from "express";
import multer from "multer";
import { Op } from "sequelize";
import models from "../models/index.js";
const { PaymentMethod, User, ProductStock, OrderDetail, Item, Order, Address, SellerPackagePayment, Area, AreaValue, Product, FlashDeal, FlashDealProduct, CouponUsage, Setting } = models;
import { sequelize } from "../config/db.js";
const router = express.Router();
const upload = multer();
import stripe from 'stripe';
import SSLCommerzPayment from "sslcommerz-lts";
import checkout from "@paypal/checkout-server-sdk";
import { getDiscountedFlashDealProduct, getDiscountedPrice, calculateShipping, generateOrderCode, generateUrlFriendlyId, checkAuth } from "../utils/commonHelper.js";
import SellerPackage from "../models/seller_package.js";
import SellerPackagePaymentHistory from "../models/SellerPackagePaymentHistory.js";
import fetch from "node-fetch"
import authMiddleware from "../middleware/auth.js";
router.get('/', authMiddleware, async (req, res) => {
  try {
    if (!req.user || req.user.user_type !== "admin") {
      return res.status(403).json({ error: "Unauthorized: Admin only" });
    }
    const { search, page = "1", per_page = "50" } = req.query;
    const { type } = req.params;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);
    let whereCondition = {};

    const items = await PaymentMethod.findAll({
      where: whereCondition,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "ASC"]],
    });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/information', async (req, res) => {
  try {

    const { search, page = "1", per_page = "50" } = req.query;
    const { type } = req.params;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);
    let whereCondition = { active: 1 };

    const items = await PaymentMethod.findAll({
      where: whereCondition,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "ASC"]],
      attributes: ['id', 'name']
    });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', upload.none(), authMiddleware, async (req, res) => {
  try {
    const { PAYMENT_METHOD, active, type } = req.body;
    const { id } = req.params;



    // Only admin can update
    if (!req.user || req.user.user_type !== "admin") {
      return res.status(403).json({ error: "Unauthorized: Admin only" });
    }

    if (
      !PAYMENT_METHOD ||
      !type ||
      !Array.isArray(type) ||
      type.length < 1 ||
      type.some((t) => !t || t.trim() === "")
    ) {
      return res.status(400).json({ error: "Credentials are required" });
    }

    const item = await PaymentMethod.findByPk(id);
    if (!item) return res.status(404).json({ error: "Item not found" });

    await item.update({ active, identifier: JSON.stringify(type) });

    res.json({ message: "Payment Method updated successfully." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Helper function to get Stripe instance with secret key
const getStripeInstance = async () => {
  try {
    const stripeConfig = await PaymentMethod.findOne({
      where: { name: "stripe", active: 1 }
    });

    if (!stripeConfig) {
      throw new Error('Stripe config not found');
    }

    const keys = JSON.parse(stripeConfig.identifier);
    const secretKey = keys[1]; // sk_test_... is always second
    return stripe(secretKey);
  } catch (error) {
    console.error('Error getting Stripe instance:', error);
    throw error;
  }
};

const getPaypalInstance = async () => {
  try {
    const paypalConfig = await PaymentMethod.findOne({
      where: { name: "paypal", active: 1 }
    });

    if (!paypalConfig) throw new Error('Paypal config not found');

    const keys = JSON.parse(paypalConfig.identifier);
    const PAYPAL_CLIENT_ID = keys[0];
    const PAYPAL_SECRET = keys[1];
    let environment;

    if (process.env.PAYPAL_MODE === "live") {
      environment = new checkout.core.LiveEnvironment(PAYPAL_CLIENT_ID, PAYPAL_SECRET);
      return new checkout.core.PayPalHttpClient(environment);
    }
    environment = new checkout.core.SandboxEnvironment(PAYPAL_CLIENT_ID, PAYPAL_SECRET);
    return new checkout.core.PayPalHttpClient(environment);
  } catch (error) {
    console.error('Error getting paypal instance:', error);
    throw error;
  }
};

const getZeprapayInstance = async () => {
  try {
    const zeprapayConfig = await PaymentMethod.findOne({
      where: { name: "zeprapay", active: 1 }
    });

    if (!zeprapayConfig) throw new Error('Zeprapay config not found');
    const keys = JSON.parse(zeprapayConfig.identifier);
    return keys;
  } catch (error) {
    console.error('Error getting paypal instance:', error);
    throw error;
  }
};

router.post("/create-paypal-order", async (req, res) => {
  req.user = await checkAuth(req);
  const t = await sequelize.transaction(); // START TRANSACTION
  try {
    const { amount, orderPayload, successUrl = null, cancelUrl = null } = req.body;

    // Step 1: Create the local order inside the transaction
    const orderResponse = await order(
      { body: orderPayload, user: req.user },
      // { status: () => ({ json: () => { } }) },
      res,
      t
    );


    if (!orderResponse?.order_id) {
      await t.rollback();
      return res.status(400).json({ error: "Failed creating local order" });
    }

    // Step 2: Create PayPal order
    const request = new checkout.orders.OrdersCreateRequest();
    request.prefer("return=representation");
    request.requestBody({
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: { currency_code: "USD", value: orderResponse?.order?.grand_total || amount },
        },
      ],
      application_context: {
        return_url: `${process.env.DOMAIN}/api/common/payment/paypal/capture-paypal-order`,
        cancel_url: `${process.env.DOMAIN}/api/common/payment${successUrl === "app" ? '/digital/mobile/cancel' : '/paypal/cancel'}`,

      },
    });

    const client = await getPaypalInstance();
    const paypalOrder = await client.execute(request);

    const paypalOrderId = paypalOrder.result.id;

    if (!paypalOrderId) {
      await t.rollback();
      return res.status(500).json({ error: "Failed creating PayPal order" });
    }

    // Step 3: Update local order with PayPal session id
    await Order.update(
      {
        payment_session_id: paypalOrderId,
        order_from: successUrl === "app" ? "app" : "web"
      },
      {
        where: { id: orderResponse.order_id },
        transaction: t,
      }
    );

    // Step 4: Commit transaction AFTER everything succeeded
    await t.commit();

    // Step 5: Return PayPal approval URL
    const approvalUrl = paypalOrder.result.links.find(
      (link) => link.rel === "approve"
    ).href;

    return res.json({ approvalUrl });

  } catch (err) {
    console.error(err);

    // ROLLBACK on ANY error
    await t.rollback();
    return res.status(500).json({ error: "PayPal order create failed" });
  }
});

//// Seler Package for Paypal
router.post("/create-paypal-order/seller/package", authMiddleware, async (req, res) => {
  const t = await sequelize.transaction(); // START TRANSACTION

  try {
    const { package_id, successUrl = "web" } = req.body;
    const code = await generateOrderCode();
    const sellerPackage = await SellerPackage.findByPk(package_id, { transaction: t });
    if (!sellerPackage) {
      await t.rollback();
      return res.status(400).json({ message: "Invalid Package" });
    }
    const amount = Number(sellerPackage?.amount);



    // Step 2: Create PayPal order
    const request = new checkout.orders.OrdersCreateRequest();
    request.prefer("return=representation");
    request.requestBody({
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: { currency_code: "USD", value: amount },
        },
      ],
      application_context: {
        return_url: `${process.env.DOMAIN}/api/common/payment/seller/paypal/capture-paypal-order`,
        // cancel_url: `${process.env.DOMAIN}/api/common/payment/paypal/cancel`,
        cancel_url: `${process.env.DOMAIN}/api/common/payment${successUrl === "app" ? '/digital/mobile/cancel?type=seller' : '/paypal/cancel'}`,

      },
    });

    const client = await getPaypalInstance();
    const paypalOrder = await client.execute(request);

    const paypalOrderId = paypalOrder.result.id;

    if (!paypalOrderId) {
      await t.rollback();
      return res.status(500).json({ error: "Failed creating PayPal order" });
    }

    // Step 3: Update local order with PayPal session id
    const newDuration = new Date();
    newDuration.setDate(newDuration.getDate() + sellerPackage?.duration);

    await SellerPackagePaymentHistory.create({
      user_id: req.user.id,
      seller_package_id: package_id,
      approval: 0,
      payment_method: "PAYPAL",
      offline_payment: 2,
      product_upload_limit: sellerPackage?.product_upload_limit || 0,
      commission: sellerPackage?.commission || 0,
      duration: newDuration ? newDuration.toISOString() : new Date().toISOString(),
      transaction_id: code,
      payment_session_id: paypalOrderId,
      order_from: successUrl === "app" ? "app" : "web"
    }, { transaction: t })


    // Step 4: Commit transaction AFTER everything succeeded
    await t.commit();

    // Step 5: Return PayPal approval URL
    const approvalUrl = paypalOrder.result.links.find(
      (link) => link.rel === "approve"
    ).href;

    return res.json({ approvalUrl });

  } catch (err) {
    console.error(err);

    // ROLLBACK on ANY error
    await t.rollback();
    return res.status(500).json({ error: "PayPal order create failed" });
  }
});

router.post("/create-zeprapay-order", async (req, res) => {
  req.user = await checkAuth(req);
  const t = await sequelize.transaction(); // START TRANSACTION
  try {
    const { orderPayload, successUrl = null } = req.body;


    // Step 1: Create the local order inside the transaction
    const orderResponse = await order(
      { body: orderPayload, user: req.user },
      // { status: () => ({ json: () => { } }) },
      res,
      t
    );

    console.log(orderResponse)

    if (!orderResponse?.order_id) {
      await t.rollback();
      return res.status(400).json({ error: "Failed creating local order" });
    }

    const amount = true ? "0.000001" : orderResponse?.order?.grand_total;
    const client = await getZeprapayInstance();
    // Step 2: Create Zeprapay order
    const response = await fetch("https://api.zeprapay.online/api/users/create_payment_session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amount,
        key: client?.[0],
        secrete: client?.[1],
        mode: process.env.ZEPRAPAY_MODE,
        success_url: `${process.env.DOMAIN}/api/common/payment/zeprapay/checkout-session`,
        failed_url: `${process.env.DOMAIN}/api/common/payment/zeprapay/checkout-session`,
        cancel_url: `${process.env.DOMAIN}/api/common/payment${successUrl === "app" ? '/digital/mobile/cancel' : '/paypal/cancel'}`,
        merchant_address: "0xca25f732256e20f72da57a7e7af27d42d45862c9",
        from_account_address: ""
      }),
    })

    const zeprapayId = await response.json();
    // console.log(zeprapayId)
    if (!zeprapayId || !zeprapayId?.session_id) {
      await t.rollback();
      return res.status(500).json({ error: "Failed creating Zeprapay order" });
    }

    // Step 3: Update local order with PayPal session id
    await Order.update(
      {
        payment_session_id: zeprapayId?.session_id,
        order_from: successUrl === "app" ? "app" : "web"
      },
      {
        where: { id: orderResponse.order_id },
        transaction: t,
      }
    );

    // Step 4: Commit transaction AFTER everything succeeded
    await t.commit();

    // Step 5: Return Zeprapay approval URL
    res.json({
      id: zeprapayId.session_id,
      url: zeprapayId?.redirect_url,
      status: 'success',
      order_id: orderResponse.order_id
    });

  } catch (err) {
    console.error(err);
    await t.rollback();
    return res.status(500).json({ error: "Zeprapay order create failed" });
  }
});

// Get Stripe config (public key)
router.get('/stripe-config', async (req, res) => {
  try {
    const stripeConfig = await PaymentMethod.findOne({
      where: { name: "stripe", active: 1 }
    });

    if (!stripeConfig) {
      return res.status(404).json({ message: 'Stripe config not found' });
    }

    const keys = JSON.parse(stripeConfig.identifier);
    const publicKey = keys[0]; // pk_test_... is always first
    res.json({
      publishableKey: publicKey,
      status: 'success'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create Stripe Checkout Session

router.post('/create-checkout-session', async (req, res) => {
  req.user = await checkAuth(req);
  const t = await sequelize.transaction();
  try {
    const { amount, currency, productName, quantity, successUrl, cancelUrl, customerEmail = null, orderPayload } = req.body;
    // Create order in your database first
    const orderResponse = await order(
      { body: orderPayload, user: req.user },
      // { status: () => ({ json: () => { } }) },
      res,
      t // Pass the transaction
    );


    if (!orderResponse?.order_id) {
      await t.rollback();
      return res.status(400).json({ error: "Failed creating order" });
    }

    const orderId = orderResponse.order?.code || orderResponse?.order_id;
    const stripeInstance = await getStripeInstance();


    const session = await stripeInstance.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: "usd" || 'bdt',
            product_data: {
              name: productName || 'Product',
            },
            unit_amount: amount, // amount in cents
          },
          quantity: quantity || 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.DOMAIN}/api/common/payment/stripe/checkout-session/{CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.DOMAIN}/api/common/payment${successUrl === "app" ? '/digital/mobile/cancel' : '/stripe/cancel'}`,
      customer_email: req.user.email,
      metadata: {
        order_id: orderResponse.order_id,
        order_token: orderResponse.order_token,
        user_id: req.user.id
      }
    });


    // Update order with Stripe session ID
    await Order.update(
      {
        payment_session_id: session.id,
        order_from: successUrl === "app" ? "app" : "web"
      },
      {
        where: { id: orderResponse.order_id },
        transaction: t
      }
    );

    // Commit transaction
    await t.commit();

    res.json({
      id: session.id,
      url: session.url,
      status: 'success',
      order_id: orderResponse.order_id
    });

  } catch (error) {
    await t.rollback();
    console.error('Error creating checkout session:', error);
    res.status(500).json({
      message: 'Error creating checkout session',
      error: error.message
    });
  }
});

// Create Stripe Checkout Session for seller package
router.post('/create-checkout-session/seller/package', authMiddleware, async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { currency, package_id, successUrl = "web" } = req.body;
    const code = await generateOrderCode();
    const sellerPackage = await SellerPackage.findByPk(package_id, { transaction: t });
    if (!sellerPackage) {
      await t.rollback();
      return res.status(400).json({ message: "Invalid Package" });
    }
    const amount = Number(sellerPackage?.amount) * 100;
    const productName = sellerPackage?.name;
    const stripeInstance = await getStripeInstance();
    const session = await stripeInstance.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: "usd" || 'bdt',
            product_data: {
              name: productName,
            },
            unit_amount: amount, // amount in cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.DOMAIN}/api/common/payment/seller/stripe/checkout-session/{CHECKOUT_SESSION_ID}`,
      // cancel_url: `${process.env.DOMAIN}/api/common/payment/stripe/cancel`,
      cancel_url: `${process.env.DOMAIN}/api/common/payment${successUrl === "app" ? '/digital/mobile/cancel?type=seller' : '/stripe/cancel'}`,
      customer_email: req.user.email,
      metadata: {
        user_id: req.user.id
      }
    });

    const newDuration = new Date();
    newDuration.setDate(newDuration.getDate() + sellerPackage?.duration);

    await SellerPackagePaymentHistory.create({
      user_id: req.user.id,
      seller_package_id: package_id,
      approval: 0,
      payment_method: "STRIPE",
      offline_payment: 2,
      product_upload_limit: sellerPackage?.product_upload_limit || 0,
      commission: sellerPackage?.commission || 0,
      duration: newDuration ? newDuration.toISOString() : new Date().toISOString(),
      transaction_id: code,
      payment_session_id: session.id,
      order_from: successUrl === "app" ? "app" : "web"
    }, { transaction: t })


    // Commit transaction
    await t.commit();

    res.json({
      id: session.id,
      url: session.url,
      status: 'success',
    });

  } catch (error) {
    await t.rollback();
    console.error('Error creating checkout session:', error);
    res.status(500).json({
      message: 'Error creating checkout session',
      error: error.message
    });
  }
});


// Verify payment status (Stripe)
// router.get('/checkout-session/:sessionId', async (req, res) => {
//   try {
//     const { sessionId } = req.params;

//     // Get Stripe instance with secret key from database
//     const stripeInstance = await getStripeInstance();
//     const session = await stripeInstance.checkout.sessions.retrieve(sessionId);

//     res.json({
//       status: session.payment_status,
//       customer_email: session.customer_details?.email,
//       amount_total: session.amount_total,
//       currency: session.currency,
//     });
//   } catch (error) {
//     console.error('Error retrieving session:', error);
//     res.status(500).json({
//       message: 'Error retrieving session',
//       error: error.message
//     });
//   }
// });

////////// sslcommerz ///////////
router.post("/ssl-init", async (req, res) => {
  req.user = await checkAuth(req);
  const t = await sequelize.transaction();
  try {
    const { total_amount, orderPayload } = req.body;
    // ------------------------------
    // 1. Create Order (pending)
    // ------------------------------
    const orderResponse = await order(
      { body: orderPayload, user: req.user },
      { status: () => ({ json: () => { } }) },
      t // <-- pass the transaction
    );

    // console.log(orderResponse)
    // return res.json(orderResponse)
    if (!orderResponse?.order_id) {
      await t.rollback();
      return res.status(400).json({ error: "Failed creating order" });
    }

    const orderId = await generateUrlFriendlyId()
    // orderResponse.order?.code || orderResponse?.order_id;

    // ------------------------------
    // 2. Load SSLCommerz credentials
    // ------------------------------
    const sslConfig = await PaymentMethod.findOne({
      where: { name: "sslcommerz", active: 1 },
      transaction: t
    });

    if (!sslConfig) {
      await t.rollback();
      return res.status(500).json({ error: "SSLCommerz config missing" });
    }

    let keys = [];
    try {
      keys = JSON.parse(sslConfig.identifier);
    } catch {
      keys = sslConfig.identifier.split(",");
    }

    const store_id = keys[0];
    const store_pass = keys[1];
    const isLive = process.env.IS_LIVE === "true";

    // ------------------------------
    // 3. Build payment payload
    // ------------------------------

    const customerInfo = orderPayload?.customer;

    const data = {
      total_amount,
      currency: "BDT",
      tran_id: orderId,
      success_url: `${process.env.DOMAIN}/api/common/payment/ssl/success`,
      fail_url: `${process.env.DOMAIN}/api/common/payment/ssl/fail`,
      cancel_url: `${process.env.DOMAIN}/api/common/payment/ssl/cancel`,
      ipn_url: `${process.env.DOMAIN}/api/common/payment/ssl/ipn`,

      cus_name: req.user?.name || (customerInfo.first_name + " " + customerInfo.last_name),
      cus_email: req.user?.email || customerInfo.email,
      cus_add1: customerInfo.address,
      cus_city: customerInfo.division,
      cus_phone: req.user?.phone || customerInfo.phone,

      shipping_method: "Courier",
      num_of_item: 1,

      ship_name: customerInfo.first_name + " " + customerInfo.last_name,
      ship_add1: customerInfo.address,
      ship_city: customerInfo.division,
      ship_postcode: "0000",
      ship_country: "Bangladesh",

      product_name: "Order Payment",
      product_category: "General",
      product_profile: "general",
    };

    // ------------------------------
    // 4. Call SSLCommerz Init
    // ------------------------------
    const sslcz = new SSLCommerzPayment(store_id, store_pass, isLive);
    const apiResponse = await sslcz.init(data);

    if (!apiResponse?.GatewayPageURL) {
      await t.rollback();
      return res.status(400).json({
        error: "SSLCommerz session creation failed",
        details: apiResponse
      });
    }

    await Order.update(
      {
        payment_session_id: orderId
      },
      {
        where: { id: orderResponse.order_id },
        transaction: t
      }
    );

    // ------------------------------
    // 5. Commit order + return URL
    // ------------------------------
    await t.commit();

    return res.json({
      url: apiResponse.GatewayPageURL,
      order_id: orderId
    });

  } catch (error) {
    await t.rollback();
    console.error("SSL INIT ERROR:", error);
    return res.status(500).json({ error: error.message });
  }
});

// Success route
router.post("/success", async (req, res) => {
  try {
    const { session_id } = req.body;
    // const { id: userId } = req.user;

    // Validate input
    if (!session_id || typeof session_id !== 'string') {
      return res.status(400).json({ error: "Valid order session is required" });
    }

    // Find the user
    // const user = await User.findByPk(userId);
    // if (!user) {
    //   return res.status(404).json({ error: "User not found" });
    // }

    // Base order query
    const orderQuery = {
      where: {
        payment_session_id: session_id,
        // payment_type: {
        //   [Op.in]: ['sslcommerz', 'stripe', 'paypal'] // Separate array values
        // }
      },
      include: [
        {
          model: OrderDetail,
          as: "order_details",
          include: [
            {
              model: Product,
              as: "product",
              attributes: ['id', 'name', 'slug'] // Select only necessary fields
            }
          ]
        },
        {
          model: User,
          as: "customer",
          attributes: ['id', 'name', 'email', 'phone'] // Select only necessary fields
        }
      ],
    };

    // Fetch the order
    const order = await Order.findOne(orderQuery);

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Authorization logic
    // if (user.user_type === "customer" && order.user_id !== user.id) {
    //   return res.status(403).json({ error: "You are not authorized to view this order" });
    // }


    res.json(order);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Fail route
router.post("/failure", async (req, res) => {
  try {
    const { session_id } = req.body;
    // const { id: userId } = req.user;

    // Validate input
    if (!session_id || typeof session_id !== 'string') {
      return res.status(400).json({ error: "Valid order session is required" });
    }

    // Find the user
    // const user = await User.findByPk(userId);
    // if (!user) {
    //   return res.status(404).json({ error: "User not found" });
    // }

    // Base order query
    const orderQuery = {
      where: {
        payment_session_id: session_id,
        payment_type: {
          [Op.in]: ['sslcommerz', 'stripe', 'paypal', 'zeprapay'] // Separate array values
        },
        payment_status: "unpaid"
      },
      include: [
        {
          model: OrderDetail,
          as: "order_details",
          include: [
            {
              model: Product,
              as: "product",
              attributes: ['id', 'name', 'slug'] // Select only necessary fields
            }
          ]
        },
        {
          model: User,
          as: "customer",
          attributes: ['id', 'name', 'email', 'phone'] // Select only necessary fields
        }
      ],
    };

    // Fetch the order
    const order = await Order.findOne(orderQuery);

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Authorization logic
    // if (user.user_type === "customer" && order.user_id !== user.id) {
    //   return res.status(403).json({ error: "You are not authorized to view this order" });
    // }

    const settingTypes = [
      "support_email",
      "support_phone",
    ];
    const settings = await Setting.findAll({
      where: { type: settingTypes },
    });

    // Convert array of {type, value} to an object
    const result = {};
    settings.forEach((s) => {
      try {
        // Parse JSON if it is an array stored as string
        result[s.type] = JSON.parse(s.value);
      } catch {
        result[s.type] = s.value;
      }
    });


    res.json({ settings: result, order });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



async function order(req, res, t) {

  // const t = await sequelize.transaction();
  try {
    const shippingConfig = Number(process.env.SHIPPING_CONFIG);
    const { cart, customer, payment_type, subtotal, total, discount = 0, order_token, coupon_id = null, auth_token = null } = req.body;
    const token = order_token || uuidv4(); // frontend may pass to prevent duplicates

    if (!req?.user && !auth_token) {
      // await t.rollback();
      return res.status(400).json({ error: "Sorry! Please try again letter." });
    }

    // Basic validations
    if (!cart || !Array.isArray(cart) || cart.length === 0) {
      // await t.rollback();
      return res.status(400).json({ error: "Your cart is empty" });
    }
    if (req?.user) {
      const currentUser = await User.findByPk(req.user.id);
      if (!currentUser) {
        // await t.rollback();
        return res.status(404).json({ error: "Logged-in user not found" });
      }
    }

    const safeInt = (val) => (val === "" || val === undefined ? null : Number(val));
    const sellerIds = new Set();
    const orderItems = []; // push objects here
    let totalWeight = 0;
    let subTotal = 0;

    for (const cartItem of cart) {
      // Fetch product + flash deal
      const product = await Product.findOne({
        where: { id: cartItem.product_id },
        include: {
          model: FlashDealProduct,
          as: "flashDeal",
          include: { model: FlashDeal, as: "flash" }
        },
        transaction: t,
        // lock: t.LOCK.UPDATE
      });

      // Fetch variant / item and its stock row
      const info = await Item.findOne({
        where: { id: cartItem.variant_id },
        include: { model: ProductStock, as: "stock" },
        transaction: t,
        // lock: t.LOCK.UPDATE
      });

      if (!product || !info) {
        // await t.rollback();
        return res.status(400).json({ message: `Product not found for ID ${cartItem.product_id}` });
      }

      // Check available stock
      const stockRow = info.stock;
      if (!stockRow || (stockRow.stock < cartItem.qty)) {
        const productName = product?.variant_product == 0 ? product.name : info?.skuCode;
        // await t.rollback();
        return res.status(400).json({ message: `Insufficient stock for ${productName}` });
      }

      // compute price (base + flash)
      let price = await getDiscountedPrice(
        info?.price,
        product?.discount_type || "amount",
        product?.discount,
        product?.discount_start_date,
        product?.discount_end_date
      );

      const isFlashDeal = await getDiscountedFlashDealProduct(
        product?.flashDeal?.flash?.start_date,
        product?.flashDeal?.flash?.end_date
      );

      if (isFlashDeal) {
        price = await getDiscountedPrice(
          info.price,
          product?.flashDeal?.discount_type || 'amount',
          product?.flashDeal?.discount,
          product?.flashDeal?.flash?.start_date,
          product?.flashDeal?.flash?.end_date
        );
      }

      if (!price || price <= 0) {
        const productName = product?.variant_product == 0 ? product.name : info?.skuCode;
        // await t.rollback();
        return res.status(400).json({ message: `Invalid price for ${productName}` });
      }

      // accumulate seller ids and items


      const itemData = {
        seller_id: product.user_id,
        product_id: product.id,
        variation: info.id,
        price: parseFloat(Number(price).toFixed(2)),
        tax: product.tax,
        quantity: Number(cartItem.qty) || 1,
        shipping_type: "home_delivery",
        stock_id: stockRow.id,
        has_shipping: product.shipping_type !== "free_shipping" ? 1 : 0,
        weight: Number(product.weight) || 0
      };

      orderItems.push(itemData);

      // multiply price by qty for subtotal
      subTotal += itemData.price * itemData.quantity;

      // multiply weight by qty (use product.weight, fallback 0)
      if (product.shipping_type !== "free_shipping") {
        totalWeight += (Number(product.weight) || 0) * itemData.quantity;
        sellerIds.add(product.user_id);
      }
    }

    let area;
    if (shippingConfig === 1) {
      if (!customer?.address || !customer?.state_id || !customer?.country_id || !customer?.first_name || !customer?.city_id || !customer?.phone) {
        // await t.rollback();
        return res.status(400).json({ message: `Customer address, country, state, city, first name, last name and phone number are required.` });
      }

      area = await Area.findOne({
        where: { country_id: customer.country_id },
        include: { model: AreaValue, as: "area_values", where: { state_id: customer.state_id } },
        transaction: t,
        // lock: t.LOCK.UPDATE
      });
    }
    else {
      // Validate customer address
      if (!customer?.address || !customer?.district_id || !customer?.division_id || !customer?.first_name || !customer?.last_name || !customer?.union_id || !customer?.upazilla_id || !customer?.phone) {
        // await t.rollback();
        return res.status(400).json({ message: `Customer address, division, district, union, upazilla, first name, last name and phone number are required.` });
      }

      area = await Area.findOne({
        where: { division_id: customer.division_id },
        include: { model: AreaValue, as: "area_values", where: { district_id: customer.district_id } },
        transaction: t,
        // lock: t.LOCK.UPDATE
      });

    }

    // Lookup area config
    if (!area) {
      // await t.rollback();
      return res.status(400).json({ message: `Shipping configuration not done yet.` });
    }

    const sellerPackages = await SellerPackagePayment.findAll({
      where: {
        user_id: Array.from(sellerIds),
        approval: 1 // or whatever status indicates active package
      },
      transaction: t
    });
    const sellerCommissionMap = {};
    sellerPackages.forEach(sp => {
      sellerCommissionMap[sp.user_id] = sp?.commission || 0;
    });

    const sellerWiseData = {};
    for (const item of orderItems) {
      if (!sellerWiseData[item.seller_id]) {
        sellerWiseData[item.seller_id] = { totalWeight: 0, items: [] };
      }

      if (item.has_shipping) {
        sellerWiseData[item.seller_id].totalWeight += item.weight * item.quantity;
      }

      sellerWiseData[item.seller_id].items.push(item);
    }


    let totalShipping = 0;
    for (const sellerId in sellerWiseData) {
      const { totalWeight, items } = sellerWiseData[sellerId];

      // if (totalWeight <= 0) continue;
      const sellerShipping = await calculateShipping(
        totalWeight,
        Number(area.after_weight) || 1,
        Number(area.extra_price) || 0,
        Number(area.price) || 0
      );


      const shippableItems = items.filter(i => i.has_shipping === 1);
      const perItemCharge = shippableItems.length > 0 ? sellerShipping / shippableItems.length : 0;
      for (const item of shippableItems) {
        item.shipping_charge = parseFloat(perItemCharge.toFixed(2));
        totalShipping += item.shipping_charge;
      }

      for (const item of items.filter(i => !i.has_shipping)) {
        item.shipping_charge = 0;
      }
    }

    if (coupon_id && req?.user) {
      const existing = await CouponUsage.findOne({
        where: { user_id: req.user.id, coupon_id },
        transaction: t
      });

      if (!existing) {
        await CouponUsage.create(
          { user_id: req.user.id, coupon_id },
          { transaction: t }
        );
      }
    }

    const numericDiscount = Number(discount) || 0;
    const grandTotal = Number((totalShipping + subTotal - numericDiscount).toFixed(2));

    // Save address if not exists
    let isExistAddress;
    if (req?.user) {
      if (shippingConfig === 1) {
        isExistAddress = await Address.findOne({
          where: {
            user_id: req.user.id,
            country_id: safeInt(customer.country_id),
            state_id: safeInt(customer.state_id),
            city_id: safeInt(customer.city_id),
          },
          transaction: t,
          // lock: t.LOCK.UPDATE
        });
      }
      else {
        isExistAddress = await Address.findOne({
          where: {
            user_id: req.user.id,
            division_id: safeInt(customer?.division_id),
            district_id: safeInt(customer?.district_id),
            upazilla_id: safeInt(customer?.upazilla_id),
            union_id: safeInt(customer?.union_id),
          },
          transaction: t,
          // lock: t.LOCK.UPDATE
        });
      }

      if (!isExistAddress) {
        await Address.create({
          user_id: req.user.id,
          shipping_name: `${customer.first_name} ${customer.last_name}`,
          phone: customer.phone || null,
          address: customer.address,
          division_id: safeInt(customer.division_id),
          district_id: safeInt(customer.district_id),
          upazilla_id: safeInt(customer.upazilla_id),
          union_id: safeInt(customer.union_id),
          country_id: safeInt(customer?.country_id),
          state_id: safeInt(customer?.state_id),
          city_id: safeInt(customer?.city_id),

        }, { transaction: t });
      }
    }

    const shippingAddress = {
      name: `${customer.first_name} ${customer.last_name}`,
      email: customer.email,
      phone: customer.phone || null,
      address: customer.address,
      division: customer.division,
      district: customer.district,
      upazilla: customer.upazilla,
      union: customer.union,
      country: customer?.country,
      state: customer?.state,
      city: customer?.city,
      postal_code: customer?.postal_code || ""
    };

    // Create order with order_token to avoid duplicates
    const order = await Order.create({
      user_id: req?.user ? req?.user?.id : null,
      guest_id: req?.user ? null : auth_token,
      grand_total: grandTotal,
      coupon_discount: numericDiscount,
      shipping_amount: totalShipping,
      sub_total: subTotal,
      shipping_address: JSON.stringify(shippingAddress),
      division_id: safeInt(customer.division_id),
      district_id: safeInt(customer.district_id),
      upazilla_id: safeInt(customer.upazilla_id),
      union_id: safeInt(customer.union_id),
      order_from: "web",
      date: Math.floor(Date.now() / 1000),
      code: await generateOrderCode(true),
      payment_type: payment_type === "cod" ? "cash_on_delivery" : payment_type,
      order_token: token,
      // payment_status: 'pending',
      additional_info: customer?.note || ""
    }, { transaction: t });

    // Insert order details and decrement stock
    for (const it of orderItems) {

      const info = await Item.findOne({ where: { id: it.variation }, include: { model: ProductStock, as: "stock" }, transaction: t });
      const product = await Product.findOne({
        where: { id: it.product_id },
        transaction: t,
        // lock: t.LOCK.UPDATE
      });

      const commissionRate = sellerCommissionMap[it.seller_id] || 0;
      const commissionAmount = (it.price * it.quantity * commissionRate) / 100;
      await OrderDetail.create({
        order_id: order.id,
        seller_id: it.seller_id,
        product_id: it.product_id,
        item_id: it.variation,
        variation: product?.variant_product == 1 ? (info?.skuCode || null) : null,
        price: it.price,
        tax: it.tax || 0,
        quantity: it.quantity,
        shipping_type: it.shipping_type,
        shipping_cost: it.shipping_charge,
        commission_calculated: commissionAmount
      }, { transaction: t });

      // decrement stock
      await ProductStock.decrement("stock", {
        by: it.quantity,
        where: { id: info.stock.id },
        transaction: t,
      });
    }

    // await t.commit();

    return {
      success: true,
      order_id: order.id,
      order_token: token,
      total_amount: grandTotal,
      order: order
    };
    return res.status(200).json(order);

  } catch (err) {
    // await t.rollback();
    console.error(err);
    return { success: false, error: err.message };
  }
}


export default router;