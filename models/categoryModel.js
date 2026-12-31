const mongoose = require("mongoose");

//create schema
const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "categore require"],
      unique: [true, "must be uniqe"],
      minlength: [3, "too short"],
      maxlength: [32, "too long"],
    },
    slug: {
      type: String,
      lowercase: true,
    },
    image: String,
  },
  { timestamps: true },
);
//create module

const CategoryModel = mongoose.model("category", categorySchema);

module.exports = CategoryModel;
