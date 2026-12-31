// Strip MongoDB operator injection ($gt, $ne, dotted paths) out of user input.
// express-mongo-sanitize is not used because Express 5 makes req.query read-only.
const sanitizeValue = (value) => {
  if (Array.isArray(value)) {
    value.forEach(sanitizeValue);
    return;
  }
  if (value === null || typeof value !== "object") return;

  Object.keys(value).forEach((key) => {
    if (key.startsWith("$") || key.includes(".")) {
      delete value[key];
    } else {
      sanitizeValue(value[key]);
    }
  });
};

const sanitize = (req, res, next) => {
  sanitizeValue(req.body);
  sanitizeValue(req.params);
  next();
};

module.exports = sanitize;
