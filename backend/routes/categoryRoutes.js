import express from "express";
import { Op } from "sequelize";
import multer from "multer";
import path from "path";
import Category from "../models/category.js";
import models from "../models/index.js";
const { CategoryTranslation, BrandTranslation } = models; // note .js

const router = express.Router();

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // make sure this folder exists
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

router.post('/get-sub-category-by-category-id', upload.none(), async (req, res) => {
  try {
    const whereCondition = { parent_id: req.body.id }
    const subCategories = await Category.findAll({
      where: whereCondition,
    });
    res.json(subCategories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/get-sub-category', async (req, res) => {
  try {
    const parents = await Category.findAll({
      where: { parent_id: 0 },
      attributes: ['id'],
    });

    const parentIds = parents.map(p => p.id);

    let whereCondition = {
      parent_id: {
        [Op.in]: parentIds
      }
    };
    const subCategories = await Category.findAll({
      where: whereCondition,
    });
    res.json(subCategories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/get-category", async (req, res) => {
  try {
    let whereCondition = {
      parent_id: 0,
    };
    // Fetch paginated data
    const categories = await Category.findAll({
      where: whereCondition,
    });

    res.json(categories);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/sub-category', async (req, res) => {
  try {
    const { search, page = "1", per_page = "10" } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    const parents = await Category.findAll({
      where: { parent_id: 0 },
      attributes: ['id'],
    });

    const parentIds = parents.map(p => p.id);

    let whereCondition = {
      parent_id: {
        [Op.in]: parentIds
      }
    };

    if (search && search.trim() !== "") {
      whereCondition = {
        ...whereCondition,
        name: {
          [Op.like]: `%${search}%`,
        },
      };
    }

    const subCategories = await Category.findAll({
      where: whereCondition,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "DESC"]],
    });

    const total = await Category.count({ where: whereCondition });
    res.json({
      data: subCategories,
      total,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/child-category', async (req, res) => {
  try {
    const { search, page = "1", per_page = "10" } = req.query;
    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    const parents = await Category.findAll({
      where: { parent_id: 0 },
      attributes: ['id'],
    });
    const parentIds = parents.map(p => p.id);

    let subWhere = {
      parent_id: { [Op.in]: parentIds },
    };
    if (search && search.trim() !== "") {
      subWhere = {
        ...subWhere,
        name: { [Op.like]: `%${search}%` },
      };
    }
    const subCategories = await Category.findAll({ where: subWhere });
    const subIds = subCategories.map(s => s.id);

    let sub_sub_categories = []; // JS compatible
    let total = 0;
    if (subIds.length > 0) {
      let subSubWhere = { parent_id: { [Op.in]: subIds } };
      if (search && search.trim() !== "") {
        subSubWhere = {
          ...subSubWhere,
          name: { [Op.like]: `%${search}%` },
        };
      }
      sub_sub_categories = await Category.findAll({
        where: subSubWhere,
        limit: pageSize,
        offset: (pageNumber - 1) * pageSize,
        order: [["id", "DESC"]],
      });
      total = await Category.count({ where: subSubWhere });
    }
    res.json({
      data: sub_sub_categories,
      total,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const { search, page = "1", per_page = "10" } = req.query;

    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(per_page, 10);

    let whereCondition = {
      parent_id: 0,
    };

    if (search && search.trim() !== "") {
      whereCondition.name = {
        [Op.like]: `%${search}%`,
      };
    }

    // Get total count
    const total = await Category.count({ where: whereCondition });

    // Fetch paginated data
    const categories = await Category.findAll({
      where: whereCondition,
      limit: pageSize,
      offset: (pageNumber - 1) * pageSize,
      order: [["id", "ASC"]],
    });

    res.json({
      data: categories,
      total,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/', upload.fields([
  { name: "banner", maxCount: 1 },
]), async (req, res) => {
  try {
    const name = req.body.name;
    let slug = name.toLowerCase().replace(/\s+/g, '-');

    // Check if the slug already exists
    let existing = await Category.findOne({ where: { slug } });
    let counter = 1;

    while (existing) {
      slug = `${name.toLowerCase().replace(/\s+/g, '-')}-${counter}`;
      existing = await Category.findOne({ where: { slug } });
      counter++;
    }

    const category = await Category.create({
      ...req.body,
      banner: req.files?.banner?.[0]?.filename || null,
      slug
    });
    const category_translation = await CategoryTranslation.create({
      name: req.body.name,
      lang: req.body?.lang || "en",
      category_id: category.id
    });

    res.status(201).json(category);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const data = await Category.findByPk(req.params.id, {
      include: { model: CategoryTranslation, as: "translations" }
    });
    if (!data) return res.status(404).json({ error: 'Category not found' });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', upload.fields([{ name: "logo", maxCount: 1 }]), async (req, res) => {
  try {
    const categoryId = req.params.id;
    // Find existing category
    // const category = await Category.findByPk(categoryId);
    const category = await Category.findOne({
      where: {
        id: categoryId,
        parent_id: 0, // parent_id not equal to 0
      },
    });
    if (!category) return res.status(404).json({ error: "Category not found" });

    // Prepare updated data
    const updatedData = { ...req.body };

    // Handle banner: only replace if new file is uploaded
    if (req.files?.logo?.[0]?.filename) {
      updatedData.banner = req.files.logo[0].filename;
    } else if (req.body.logoPreview) {
      // Keep existing banner from client preview
      updatedData.banner = category.banner; // keep current banner
    }

    // Handle translations
    const lang = req.body?.lang || "en";
    if (lang === "en" && req.body.name) {
      updatedData.name = req.body.name;
    } else {
      delete updatedData.name;
    }

    // Update category
    await category.update(updatedData);
    let translation = await CategoryTranslation.findOne({
      where: { category_id: categoryId, lang },
    });
    if (translation) {
      await translation.update({ name: req.body.name });
    } else {
      // Create new translation
      await CategoryTranslation.create({
        name: req.body.name,
        lang,
        category_id: categoryId,
      });
    }

    res.status(200).json(category);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
});

router.put('/sub-category/:id', upload.none(), async (req, res) => {
  try {
    const categoryId = req.params.id;

    const category = await Category.findOne({
      where: {
        id: categoryId,
        parent_id: { [Op.ne]: 0 }, // parent_id not equal to 0
      },
    });
    if (!category) return res.status(404).json({ error: "Sub Category not found" });

    // Prepare updated data
    const updatedData = { ...req.body };

    // Handle translations
    const lang = req.body?.lang || "en";
    if (lang === "en" && req.body.name) {
      updatedData.name = req.body.name;
    } else {
      delete updatedData.name;
    }

    // Update category
    await category.update(updatedData);
    let translation = await CategoryTranslation.findOne({
      where: { category_id: categoryId, lang },
    });
    if (translation) {
      await translation.update({ name: req.body.name });
    } else {
      // Create new translation
      await CategoryTranslation.create({
        name: req.body.name,
        lang,
        category_id: categoryId,
      });
    }

    res.status(200).json(category);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
});

router.put('/child-category/:id', upload.none(), async (req, res) => {
  try {
    const parents = await Category.findAll({
      where: { parent_id: 0 },
      attributes: ['id'],
    });
    const parentIds = parents.map(p => p.id);
    const subCategories = await Category.findAll({
      where: {
        parent_id: { [Op.in]: parentIds }
      },
      attributes: ['id'],
    });

    const subCategoryIds = subCategories.map(sc => sc.id);

    // check if parent_id is valid (must exist in subCategories)
    if (req.body.parent_id && !subCategoryIds.includes(Number(req.body.parent_id))) {
      return res.status(400).json({
        error: "Invalid parent_id. Must be a sub-category of a root category.",
      });
    }
    const categoryId = req.params.id;

    const category = await Category.findOne({
      where: {
        id: categoryId,
        parent_id: { [Op.ne]: 0 }, // parent_id not equal to 0
      },
    });
    if (!category) return res.status(404).json({ error: "Child Category not found" });

    // Prepare updated data
    const updatedData = { ...req.body };

    // Handle translations
    const lang = req.body?.lang || "en";
    if (lang === "en" && req.body.name) {
      updatedData.name = req.body.name;
    } else {
      delete updatedData.name;
    }

    // Update category
    await category.update(updatedData);
    let translation = await CategoryTranslation.findOne({
      where: { category_id: categoryId, lang },
    });
    if (translation) {
      await translation.update({ name: req.body.name });
    } else {
      // Create new translation
      await CategoryTranslation.create({
        name: req.body.name,
        lang,
        category_id: categoryId,
      });
    }
    res.status(200).json(category);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const data = await Category.findByPk(req.params.id);
    if (!data) return res.status(404).json({ error: 'Category not found' });
    await data.destroy();
    res.json({ message: 'Category deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
