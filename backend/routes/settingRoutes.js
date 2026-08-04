import express from "express";
import bcrypt from "bcryptjs";
import { Op } from "sequelize";
import models from "../models/index.js";
const {Setting } = models;
import { sequelize } from "../config/db.js";
import multer from "multer";
import path from "path";
import fs from "fs";

const router = express.Router();

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/"); // Make sure this folder exists
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

router.post('/seo-settings', upload.any(), async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const {
      meta_title,
      meta_description,
      meta_keywords,
    } = req.body;


    // Define all setting types we want to update
    const settingTypes = [
      'meta_title',
      'meta_description', 
      'meta_keywords',
    ];

    // Handle file uploads and add them to setting types
    const files = req.files || [];
    const fileUpdates = {};

    // return res.status(500).json(req.files)

    files.forEach(file => {
      const fieldName = file.fieldname;
      if (['meta_image'].includes(fieldName)) {
        fileUpdates[fieldName] = `${file.filename}`;
        settingTypes.push(fieldName);
      } 
    });
    

    // Prepare all settings data
    const settingsData = [
      { type: 'meta_title', value: meta_title },
      { type: 'meta_description', value: meta_description },
      { type: 'meta_keywords', value: meta_keywords || '' },
  
      ...Object.entries(fileUpdates).map(([type, value]) => ({ type, value }))
    ];


    const existingSettings = await Setting.findAll({
      where: {
        type: {
          [Op.in]: ['meta_image']
        }
      },
      transaction
    });

    const oldFiles = {};
    existingSettings.forEach(setting => {
      oldFiles[setting.type] = setting.value;
    });




    // Update or create each setting
    const updatePromises = settingsData.map(async (setting) => {
      const [affectedCount] = await Setting.update(
        { 
          value: setting.value,
          updated_at: new Date()
        },
        {
          where: { type: setting.type },
          transaction
        }
      );


      // If no rows were updated, create new setting
      if (affectedCount === 0) {
        await Setting.create(
          {
            type: setting.type,
            value: setting.value,
            created_at: new Date(),
            updated_at: new Date()
          },
          { transaction }
        );
      }
    });

    await Promise.all(updatePromises);

    // Commit transaction
    await transaction.commit();

    // Delete old files if they were replaced
    for (const [fieldName, filePath] of Object.entries(oldFiles)) {
      if (fileUpdates[fieldName] && filePath && fs.existsSync(filePath)) {
        fs.unlink(filePath, (err) => {
          if (err) console.error('Error deleting old file:', err);
        });
      }
    }

    // Fetch all updated settings
    const updatedSettings = await Setting.findAll({
      where: {
        type: {
          [Op.in]: settingTypes
        }
      }
    });

    // Convert to object for response
    const settingsObject = {};
    updatedSettings.forEach(setting => {
      settingsObject[setting.type] = setting.value;
    });

    res.status(200).json({
      success: true,
      message: 'SEO settings updated successfully',
      data: settingsObject
    });

  } catch (error) {
    // Rollback transaction in case of error
    await transaction.rollback();
    
    console.error('SEO settings update error:', error);
    
    // Clean up uploaded files in case of error
    if (req.files) {
      req.files.forEach(file => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      });
    }

    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});


router.post('/system-settings', upload.any(), async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const {
      site_name,
      website_name,
      site_motto,
      timezone,
      warehouse_status,
    } = req.body;


    // Validate required fields
    if (!site_name || !website_name) {
      return res.status(400).json({
        success: false,
        error: 'Site name and website name are required'
      });
    }

    // Define all setting types we want to update
    const settingTypes = [
      'site_name',
      'website_name', 
      'site_motto',
      'timezone',
      'warehouse_status',
    ];

    // Handle file uploads and add them to setting types
    const files = req.files || [];
    const fileUpdates = {};

    // return res.status(500).json(req.files)

    files.forEach(file => {
      const fieldName = file.fieldname;
      if (['site_icon', 'system_logo_white', 'system_logo_black'].includes(fieldName)) {
        fileUpdates[fieldName] = `${file.filename}`;
        settingTypes.push(fieldName);
      } 
    });
    

    // Prepare all settings data
    const settingsData = [
      { type: 'site_name', value: site_name },
      { type: 'website_name', value: website_name },
      { type: 'site_motto', value: site_motto || '' },
      { type: 'timezone', value: timezone || 'UTC' },
      { type: 'warehouse_status', value: warehouse_status || '' },
     
      ...Object.entries(fileUpdates).map(([type, value]) => ({ type, value }))
    ];


    const existingSettings = await Setting.findAll({
      where: {
        type: {
          [Op.in]: ['site_icon', 'system_logo_white', 'system_logo_black']
        }
      },
      transaction
    });

    const oldFiles = {};
    existingSettings.forEach(setting => {
      oldFiles[setting.type] = setting.value;
    });




    // Update or create each setting
    const updatePromises = settingsData.map(async (setting) => {
      const [affectedCount] = await Setting.update(
        { 
          value: setting.value,
          updated_at: new Date()
        },
        {
          where: { type: setting.type },
          transaction
        }
      );


      // If no rows were updated, create new setting
      if (affectedCount === 0) {
        await Setting.create(
          {
            type: setting.type,
            value: setting.value,
            created_at: new Date(),
            updated_at: new Date()
          },
          { transaction }
        );
      }
    });

    await Promise.all(updatePromises);

    // Commit transaction
    await transaction.commit();

    // Delete old files if they were replaced
    for (const [fieldName, filePath] of Object.entries(oldFiles)) {
      if (fileUpdates[fieldName] && filePath && fs.existsSync(filePath)) {
        fs.unlink(filePath, (err) => {
          if (err) console.error('Error deleting old file:', err);
        });
      }
    }

    // Fetch all updated settings
    const updatedSettings = await Setting.findAll({
      where: {
        type: {
          [Op.in]: settingTypes
        }
      }
    });

    // Convert to object for response
    const settingsObject = {};
    updatedSettings.forEach(setting => {
      settingsObject[setting.type] = setting.value;
    });

    res.status(200).json({
      success: true,
      message: 'System settings updated successfully',
      data: settingsObject
    });

  } catch (error) {
    // Rollback transaction in case of error
    await transaction.rollback();
    
    console.error('System settings update error:', error);
    
    // Clean up uploaded files in case of error
    if (req.files) {
      req.files.forEach(file => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      });
    }

    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});


router.post('/general-settings', async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const {
      base_color,
      base_hov_color,
      secondary_base_color,
      secondary_base_hov_color
    } = req.body;

    
    // Define all setting types we want to update
    const settingTypes = [
      'base_color',
      'base_hov_color', 
      'secondary_base_color',
      'secondary_base_hov_color',
    ];


    const settingsData = [
      { type: 'base_color', value: base_color || '' },
      { type: 'base_hov_color', value: base_hov_color  || '' },
      { type: 'secondary_base_color', value: secondary_base_color || '' },
      { type: 'secondary_base_hov_color', value: secondary_base_hov_color || '' },
    
    ];



    // Update or create each setting
    const updatePromises = settingsData.map(async (setting) => {
      const [affectedCount] = await Setting.update(
        { 
          value: setting.value,
          updated_at: new Date()
        },
        {
          where: { type: setting.type },
          transaction
        }
      );


      // If no rows were updated, create new setting
      if (affectedCount === 0) {
        await Setting.create(
          {
            type: setting.type,
            value: setting.value,
            created_at: new Date(),
            updated_at: new Date()
          },
          { transaction }
        );
      }
    });

    await Promise.all(updatePromises);

    // Commit transaction
    await transaction.commit();

   

    // Fetch all updated settings
    const updatedSettings = await Setting.findAll({
      where: {
        type: {
          [Op.in]: settingTypes
        }
      }
    });

    // Convert to object for response
    const settingsObject = {};
    updatedSettings.forEach(setting => {
      settingsObject[setting.type] = setting.value;
    });

    res.status(200).json({
      success: true,
      message: 'General settings updated successfully',
      data: settingsObject
    });

  } catch (error) {
    // Rollback transaction in case of error
    await transaction.rollback();
    
    console.error('General settings update error:', error);
    
 
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});




router.post('/cookies-settings', async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const {
      cookies_agreement_text,
      show_cookies_agreement,
    } = req.body;

    
    // Define all setting types we want to update
    const settingTypes = [
       'cookies_agreement_text',
      'show_cookies_agreement',
    ];


    const settingsData = [
      { type: 'cookies_agreement_text', value: cookies_agreement_text || '' },
      { type: 'show_cookies_agreement', value: show_cookies_agreement  || '' },

    ];


    // Update or create each setting
    const updatePromises = settingsData.map(async (setting) => {
      const [affectedCount] = await Setting.update(
        { 
          value: setting.value,
          updated_at: new Date()
        },
        {
          where: { type: setting.type },
          transaction
        }
      );


      // If no rows were updated, create new setting
      if (affectedCount === 0) {
        await Setting.create(
          {
            type: setting.type,
            value: setting.value,
            created_at: new Date(),
            updated_at: new Date()
          },
          { transaction }
        );
      }
    });

    await Promise.all(updatePromises);

    // Commit transaction
    await transaction.commit();

    const updatedSettings = await Setting.findAll({
      where: {
        type: {
          [Op.in]: settingTypes
        }
      }
    });

    // Convert to object for response
    const settingsObject = {};
    updatedSettings.forEach(setting => {
      settingsObject[setting.type] = setting.value;
    });

    res.status(200).json({
      success: true,
      message: 'Cookies settings updated successfully',
      data: settingsObject
    });

  } catch (error) {
    // Rollback transaction in case of error
    await transaction.rollback();
    
    console.error('Cookies settings update error:', error);
    
 
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});



router.post("/business-rules/toggle", async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { field_name, field_val } = req.body;

    if (!field_name) {
      return res.status(422).json({
        success: false,
        message: "field_name is required",
      });
    }

    // Determine new value by toggling
    const newValue = field_val == 1 ? 0 : 1;

    // Check if setting already exists
    const existing = await Setting.findOne({
      where: { type: field_name },
      transaction,
    });

    if (existing) {
      // Update
      await existing.update(
        {
          value: newValue,
          updated_at: new Date(),
        },
        { transaction }
      );
    } else {
      // Insert
      await Setting.create(
        {
          type: field_name,
          value: newValue,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );
    }

    await transaction.commit();

    // Return updated value
    const updated = await Setting.findOne({
      where: { type: field_name },
    });

    return res.status(200).json({
      success: true,
      message: "Business rule updated successfully",
      data: {
        [updated.type]: updated.value,
      },
      new_value: updated.value, // handy for frontend toggle
    });
  } catch (error) {
    await transaction.rollback();

    console.error("Business rule update error:", error);

    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: error.message,
    });
  }
});



router.post('/social-media', async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const {
      facebook_link,
      instagram_link,
      twitter_link,
      linkedin_link,
      youtube_link,
    } = req.body;

    
    // Define all setting types we want to update
    const settingTypes = [
      "facebook_link",
      "instagram_link",
      "twitter_link",
      "linkedin_link",
      "youtube_link",
    ];


    const settingsData = [
      { type: 'facebook_link', value: facebook_link || '' },
      { type: 'instagram_link', value: instagram_link  || '' },
      { type: 'twitter_link', value: twitter_link || '' },
      { type: 'linkedin_link', value: linkedin_link  || '' },
      { type: 'youtube_link', value: youtube_link || '' },
      

    ];


    // Update or create each setting
    const updatePromises = settingsData.map(async (setting) => {
      const [affectedCount] = await Setting.update(
        { 
          value: setting.value,
          updated_at: new Date()
        },
        {
          where: { type: setting.type },
          transaction
        }
      );


      // If no rows were updated, create new setting
      if (affectedCount === 0) {
        await Setting.create(
          {
            type: setting.type,
            value: setting.value,
            created_at: new Date(),
            updated_at: new Date()
          },
          { transaction }
        );
      }
    });

    await Promise.all(updatePromises);

    // Commit transaction
    await transaction.commit();

    const updatedSettings = await Setting.findAll({
      where: {
        type: {
          [Op.in]: settingTypes
        }
      }
    });

    // Convert to object for response
    const settingsObject = {};
    updatedSettings.forEach(setting => {
      settingsObject[setting.type] = setting.value;
    });

    res.status(200).json({
      success: true,
      message: 'Social Media updated successfully',
      data: settingsObject
    });

  } catch (error) {
    // Rollback transaction in case of error
    await transaction.rollback();
    
    console.error('Social Media update error:', error);
    
 
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});


router.post('/contact-settings', async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const {
      support_email,
      support_phone,
      address,
    } = req.body;

    // Define all setting types we want to update
    const settingTypes = [
      "support_email",
      "support_phone",
      "address",
    ];


    const settingsData = [
      { type: 'support_email', value: support_email || '' },
      { type: 'support_phone', value: support_phone  || '' },
      { type: 'address', value: address || '' },
      
    ];


    // Update or create each setting
    const updatePromises = settingsData.map(async (setting) => {
      const [affectedCount] = await Setting.update(
        { 
          value: setting.value,
          updated_at: new Date()
        },
        {
          where: { type: setting.type },
          transaction
        }
      );


      // If no rows were updated, create new setting
      if (affectedCount === 0) {
        await Setting.create(
          {
            type: setting.type,
            value: setting.value,
            created_at: new Date(),
            updated_at: new Date()
          },
          { transaction }
        );
      }
    });

    await Promise.all(updatePromises);

    // Commit transaction
    await transaction.commit();

    const updatedSettings = await Setting.findAll({
      where: {
        type: {
          [Op.in]: settingTypes
        }
      }
    });

    // Convert to object for response
    const settingsObject = {};
    updatedSettings.forEach(setting => {
      settingsObject[setting.type] = setting.value;
    });

    res.status(200).json({
      success: true,
      message: 'Contact updated successfully',
      data: settingsObject
    });

  } catch (error) {
    // Rollback transaction in case of error
    await transaction.rollback();
    
    console.error('Contact update error:', error);
    
 
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

router.post('/pixel-setting', async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const {
      facebook_pixel,
      facebook_pixel_id,
      google_analytics,
      google_analytic_tracking_id
    } = req.body;

    // Define all setting types we want to update
    const settingTypes = [
      "facebook_pixel",
      "facebook_pixel_id",
      "google_analytics",
      "google_analytic_tracking_id",
    ];

    const settingsData = [
      { type: 'facebook_pixel', value: facebook_pixel || '' },
      { type: 'facebook_pixel_id', value: facebook_pixel_id  || '' },
      { type: 'google_analytics', value: google_analytics || '' },
      { type: 'google_analytic_tracking_id', value: google_analytic_tracking_id || '' },
    ];


    // Update or create each setting
    const updatePromises = settingsData.map(async (setting) => {
      const [affectedCount] = await Setting.update(
        { 
          value: setting.value,
          updated_at: new Date()
        },
        {
          where: { type: setting.type },
          transaction
        }
      );


      // If no rows were updated, create new setting
      if (affectedCount === 0) {
        await Setting.create(
          {
            type: setting.type,
            value: setting.value,
            created_at: new Date(),
            updated_at: new Date()
          },
          { transaction }
        );
      }
    });

    await Promise.all(updatePromises);

    // Commit transaction
    await transaction.commit();

    const updatedSettings = await Setting.findAll({
      where: {
        type: {
          [Op.in]: settingTypes
        }
      }
    });

    // Convert to object for response
    const settingsObject = {};
    updatedSettings.forEach(setting => {
      settingsObject[setting.type] = setting.value;
    });

    res.status(200).json({
      success: true,
      message: 'Contact updated successfully',
      data: settingsObject
    });

  } catch (error) {
    // Rollback transaction in case of error
    await transaction.rollback();
    
    console.error('Contact update error:', error);
    
 
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});


router.get('/business-rules', async (req, res) => {
  try {
    const businessRuleTypes = [
      'https_activation',
      'maintenance_mode_activation',
      'coupon_system_activation',
      'admin_approval_seller_product',
      'email_verification',
      'newsletter_activation'
    ];

    const businessRules = await Setting.findAll({
      where: {
        type: businessRuleTypes
      },
      attributes: ['id', 'type', 'value'],
      order: [['id', 'ASC']]
    });

    const ruleNames = {
      https_activation: 'HTTPS Activation',
      maintenance_mode_activation: 'Maintenance Mode Activation',
      coupon_system_activation: 'Coupon System Activation',
      admin_approval_seller_product: 'Admin Approval On Seller Product',
      email_verification: 'Email Verification',
      newsletter_activation: 'Newsletter Activation'
    };

    const transformedRules = businessRules.map(rule => ({
      id: rule.id,
      name: ruleNames[rule.type] || rule.type, 
      value: rule.value,
      field_name: rule.type
    }));

    res.status(200).json({
      success: true,
      data: transformedRules
    });
  } catch (error) {
    console.error('Business rules fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});




router.get('/fetch/social-setting', async (req, res) => {
  try {
    const settings = await Setting.findAll({
      where: {
        type: {
          [Op.in]: [
            'twitter_link',
            'facebook_link',
            'linkedin_link',
            'youtube_link',
            'instagram_link',
          ]
        }
      }
    });

    // Convert array to object
    const settingsObject = {};
    settings.forEach(setting => {
      settingsObject[setting.type] = setting.value;
    });

    res.status(200).json({
      success: true,
      data: settingsObject
    });
  } catch (error) {
    console.error('Social media settings fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

router.get('/fetch/pixel-setting', async (req, res) => {
  try {
    const settings = await Setting.findAll({
      where: {
        type: {
          [Op.in]: [
            'facebook_pixel',
            'facebook_pixel_id',
            'google_analytics',
            'google_analytic_tracking_id',
          ]
        }
      }
    });

    // Convert array to object
    const settingsObject = {};
    settings.forEach(setting => {
      settingsObject[setting.type] = setting.value;
    });

    res.status(200).json({
      success: true,
      data: settingsObject
    });
  } catch (error) {
    console.error('Pixel setting settings fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});


router.get('/fetch/contact-settings', async (req, res) => {
  try {
    const settings = await Setting.findAll({
      where: {
        type: {
          [Op.in]: [
            'address',
            'support_email',
            'support_phone',
          ]
        }
      }
    });

    // Convert array to object
    const settingsObject = {};
    settings.forEach(setting => {
      settingsObject[setting.type] = setting.value;
    });

    res.status(200).json({
      success: true,
      data: settingsObject
    });
  } catch (error) {
    console.error('Contact settings fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});


router.get('/system-settings', async (req, res) => {
  try {
    const settings = await Setting.findAll({
      where: {
        type: {
          [Op.in]: [
            'site_name',
            'website_name',
            'site_motto',
            'timezone',
            'site_icon',
            'system_logo_white',
            'system_logo_black',
            'base_color',
            'base_hov_color',
            'secondary_base_color',
            'secondary_base_hov_color',
            'warehouse_status'
          ]
        }
      }
    });

    // Convert array to object
    const settingsObject = {};
    settings.forEach(setting => {
      settingsObject[setting.type] = setting.value;
    });

    res.status(200).json({
      success: true,
      data: settingsObject
    });
  } catch (error) {
    console.error('System settings fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

router.get('/cookies-settings', async (req, res) => {
  try {
    const cookiesSettingTypes = [
      'cookies_agreement_text',
      'show_cookies_agreement'
    ];

    const cookiesSettings = await Setting.findAll({
      where: {
        type: cookiesSettingTypes
      },
      attributes: ['type', 'value']
    });

   
    const settingsObject = {};
    cookiesSettings.forEach(setting => {
      settingsObject[setting.type] = setting.value;
    });

    res.status(200).json({
      success: true,
      data: {
        cookies_agreement_text: settingsObject.cookies_agreement_text || '',
        show_cookies_agreement: parseInt(settingsObject.show_cookies_agreement) || 0
      }
    });
  } catch (error) {
    console.error('Cookies settings fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});


router.get('/fetch/seo-setting', async (req, res) => {
  try {
    const settings = await Setting.findAll({
      where: {
        type: {
          [Op.in]: [
            'meta_title',
            'meta_description',
            'meta_keywords',
            'meta_image',
          ]
        }
      }
    });

    // Convert array to object
    const settingsObject = {};
    settings.forEach(setting => {
      settingsObject[setting.type] = setting.value;
    });

    res.status(200).json({
      success: true,
      data: settingsObject
    });
  } catch (error) {
    
    console.error('SEO settings fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});


router.get('/check-warehouses-active/', async (req, res) => {
  try {
    const settings = await Setting.findAll({
      where: {
        type: {
          [Op.in]: [
            'warehouse_status',
          ]
        }
      }
    });

    // Convert array to object
    const settingsObject = {};
    settings.forEach(setting => {
      settingsObject[setting.type] = setting.value;
    });

   res.status(200).json({
  warehouse_status: settings[0]?.value ?? null
});

   
  } catch (error) {
    
    console.error('SEO settings fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});



export default router;