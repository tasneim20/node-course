const slugify = require("slugify");
const asyncHandler = require("express-async-handler");

const ApiError = require("../utils/apiError");
const SubCategory = require("../models/subCategoryModel");

// Nested route: POST /api/v1/categories/:categoryId/subcategories
// take the parent id from the URL when it is not sent in the body
exports.setCategoryIdToBody = (req, res, next) => {
  if (!req.body.category) req.body.category = req.params.categoryId;
  next();
};

// Nested route: GET /api/v1/categories/:categoryId/subcategories
// build the filter so only the children of that category are returned
exports.createFilterObj = (req, res, next) => {
  req.filterObj = req.params.categoryId ? { category: req.params.categoryId } : {};
  next();
};

// @desc    Create subCategory
// @route   POST /api/v1/subcategories
// @access  Private
exports.createSubCategory = asyncHandler(async (req, res) => {
  const { name, category } = req.body;

  const subCategory = await SubCategory.create({
    name,
    slug: slugify(name),
    category,
  });

  // the pre(/^find/) hook does not run on create, so populate manually
  await subCategory.populate({ path: "category", select: "name -_id" });

  res.status(201).json({ data: subCategory });
});

//اجيب بهذا الاسم
exports.getSubCategory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const subCategory = await SubCategory.findById(id);
  if (!subCategory) {
    return next(new ApiError(`NO subcategory for this id ${id}`, 404));
  }
  res.status(200).json({ data: subCategory });
});

//اجيبهن كلهن بس موزعين على صفحات
exports.getSubCategories = asyncHandler(async (req, res) => {
  const page = req.query.page * 1 || 1;
  const limit = req.query.limit * 1 || 5;
  const skip = (page - 1) * limit;
  const filter = req.filterObj || {};
  const subCategories = await SubCategory.find(filter).skip(skip).limit(limit);
  res
    .status(200)
    .json({ result: subCategories.length, page, data: subCategories });
});

//update specafic subcategory
exports.updateSubCategory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { name, category } = req.body;
  const subCategory = await SubCategory.findOneAndUpdate(
    { _id: id },
    { name, slug: slugify(name), category },
    { new: true },
  );
  if (!subCategory) {
    return next(new ApiError(`NO subcategory for this id ${id}`, 404));
  }
  res.status(200).json({ data: subCategory });
});

//delete specafic subcategory
exports.deleteSubCategory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const subCategory = await SubCategory.findByIdAndDelete(id);
  if (!subCategory) {
    return next(new ApiError(`NO subcategory for this id ${id}`, 404));
  }
  res.status(204).send();
});
