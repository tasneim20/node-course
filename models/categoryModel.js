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

// Store only the file name in the DB, but always return a full URL
const setImageURL = (doc) => {
  if (doc.image && !doc.image.startsWith("http")) {
    doc.image = `${process.env.BASE_URL}/categories/${doc.image}`;
  }
};

categorySchema.post("init", setImageURL);
categorySchema.post("save", setImageURL);

const CategoryModel = mongoose.model("Category", categorySchema);

module.exports = CategoryModel;
