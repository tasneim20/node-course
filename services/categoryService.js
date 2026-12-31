const path = require("path");
const crypto = require("crypto");
const sharp = require("sharp");
const slugify = require("slugify");
const asyncHandler = require("express-async-handler");
const Category = require("../models/categoryModel");
const ApiError = require("../utils/apiError");
const { uploadSingleImage } = require("../middlewares/uploadImageMiddleware");

// Accept one file sent in the "image" field
exports.uploadCategoryImage = uploadSingleImage("image");

// Normalise the upload: 600x600 jpeg at 95% quality, saved under uploads/categories
exports.resizeImage = asyncHandler(async (req, res, next) => {
  if (!req.file) return next();

  const filename = `category-${crypto.randomUUID()}-${Date.now()}.jpeg`;

  await sharp(req.file.buffer)
    .resize(600, 600)
    .toFormat("jpeg")
    .jpeg({ quality: 95 })
    .toFile(path.join("uploads", "categories", filename));

  // only the file name is stored; the model turns it into a full URL
  req.body.image = filename;

  return next();
});

//اجيب بهذا الاسم
exports.getCategory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const category = await Category.findById(id);
  if (!category) {
    return next(new ApiError(`NO category for this id ${id}`, 404));
  }
  res.status(200).json({ data: category });
});

//اجيبهن كلهن بس موزعين على صفحات
exports.getCategories = asyncHandler(async (req, res) => {
  const page = req.query.page * 1 || 1;
  const limit = req.query.limit * 1 || 5;
  const skip = (page - 1) * limit;
  const categories = await Category.find({}).skip(skip).limit(limit);
  res.status(200).json({ result: categories.length, page, data: categories });
});

//create category
exports.createCategories = asyncHandler(async (req, res) => {
  const { name, image } = req.body;

  const category = await Category.create({
    name,
    slug: slugify(name),
    image,
  });

  res.status(201).json({
    data: category,
  });
});

//update specafic category
exports.updateCategory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { name, image } = req.body;

  const fieldsToUpdate = {};
  if (name) {
    fieldsToUpdate.name = name;
    fieldsToUpdate.slug = slugify(name);
  }
  if (image) fieldsToUpdate.image = image;

  const category = await Category.findOneAndUpdate(
    { _id: id },
    fieldsToUpdate,
    { new: true },
  );
  if (!category) {
    return next(new ApiError(`NO category for this id ${id}`, 404));
  }
  res.status(200).json({ data: category });
});

//delete specafic category
exports.deleteCategory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const category = await Category.findByIdAndDelete(id);
  if (!category) {
    return next(new ApiError(`NO category for this id ${id}`, 404));
  }
  res.status(204).send();
});
