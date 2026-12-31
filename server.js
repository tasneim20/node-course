const path = require("path");

const express = require("express");
const dotenv = require("dotenv");
const morgan = require("morgan");
const helmet = require("helmet");
const cors = require("cors");
const compression = require("compression");
const { rateLimit } = require("express-rate-limit");
const hpp = require("hpp");

const ApiError = require("./utils/apiError");
const globalError = require("./middlewares/errorMiddleware");
const sanitize = require("./middlewares/sanitizeMiddleware");
const dbConnection = require("./config/database");

dotenv.config({ path: "config.env" });

const app = express();

dbConnection();

// ---------- security & performance ----------

// Secure HTTP headers. crossOriginResourcePolicy is relaxed so a browser on
// another origin can still load the images we serve from /uploads.
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

// Allow browser clients. Lock this down with { origin: [...] } before production.
app.use(cors());
app.options(/.*/, cors());

// gzip/brotli the responses
app.use(compression());

// Body parsers, with a size cap so a huge JSON payload cannot exhaust memory
app.use(express.json({ limit: "20kb" }));
app.use(express.urlencoded({ extended: true, limit: "20kb" }));

// Serve the uploaded images: uploads/categories/x.jpeg -> /categories/x.jpeg
app.use(express.static(path.join(__dirname, "uploads")));

// Drop any $operator or dotted key coming from the client
app.use(sanitize);

// Reject duplicated query parameters (?sort=a&sort=b), except the ones
// that are legitimately repeatable
app.use(hpp({ whitelist: ["page", "limit", "sort", "fields"] }));

// Throttle the API: 100 requests per 15 minutes per IP
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: "Too many requests from this IP, please try again in 15 minutes",
  }),
);

// ---------- routes ----------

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
