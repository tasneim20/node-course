const { check } = require("express-validator");
const validatorMiddleware = require("../../middlewares/validatorMiddleware");

// Used on the nested routes to reject a malformed :categoryId early
exports.nestedCategoryIdValidator = [
  check("categoryId")
    .optional()
    .isMongoId()
    .withMessage("invalid category id format"),
  validatorMiddleware,
];

exports.getSubCategoryValidator = [
  check("id").isMongoId().withMessage("invalid subcategory id format"),
  validatorMiddleware,
];

exports.createSubCategoryValidator = [
  check("name")
    .notEmpty()
    .withMessage("subcategory required")
    .isLength({ min: 3 })
    .withMessage("too short subcategory name")
    .isLength({ max: 32 })
    .withMessage("too long subcategory name"),
  check("category")
    .notEmpty()
    .withMessage("subcategory must belong to a category")
    .isMongoId()
    .withMessage("invalid category id format"),
  validatorMiddleware,
];

exports.updateSubCategoryValidator = [
  check("id").isMongoId().withMessage("invalid subcategory id format"),

  validatorMiddleware,
];

exports.deleteSubCategoryValidator = [
  check("id").isMongoId().withMessage("invalid subcategory id format"),

  validatorMiddleware,
];
