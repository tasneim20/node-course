const express = require("express");
const dotenv = require("dotenv");
const morgan = require("morgan");
const ApiError = require("./utils/apiError");
const globalError = require("./middlewares/errorMiddleware");
const dbConnection = require("./config/database");

dotenv.config({ path: "config.env" });

const app = express();

dbConnection();

app.use(express.json());

const categoryRoute = require("./routes/categoryRoute");
const subCategoryRoute = require("./routes/subCategoryRoute");

const PORT = process.env.PORT || 8000;

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
  console.log(`mode: ${process.env.NODE_ENV}`);
}

app.get("/", (req, res) => {
  res.send("Our API");
});

app.use("/api/v1/categories", categoryRoute);
app.use("/api/v1/subcategories", subCategoryRoute);

//Handle Unhandled Routes and Send Error to Error Handling Middleware
app.all(/.*/, (req, res, next) => {
  next(new ApiError(`can not find this route :${req.originalUrl}`, 400));
});

//error handling meddleware
app.use(globalError);

app.listen(PORT, () => {
  console.log(`App running on port ${PORT}`);
});

process.on("unhandledRejection", (err) => {
  console.error(`unhandledRejection Error:${err.name}|${err.message}`);
  process.exit(1);
});
