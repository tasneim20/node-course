const multer = require("multer");
const ApiError = require("../utils/apiError");

// Keep the file in memory so sharp can process it before anything touches disk
const multerOptions = () => {
  const multerStorage = multer.memoryStorage();

  const multerFilter = (req, file, cb) => {
    if (file.mimetype.startsWith("image")) {
      cb(null, true);
    } else {
      cb(new ApiError("Only image files are allowed", 400), false);
    }
  };

  return multer({
    storage: multerStorage,
    fileFilter: multerFilter,
    limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
  });
};

exports.uploadSingleImage = (fieldName) =>
  multerOptions().single(fieldName);

exports.uploadMixOfImages = (arrayOfFields) =>
  multerOptions().fields(arrayOfFields);
