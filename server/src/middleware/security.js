const cleanObject = (obj) => {
  if (!obj || typeof obj !== "object") return obj;
  for (const key of Object.keys(obj)) {
    if (key.startsWith("$") || key.includes(".")) {
      delete obj[key];
    } else if (typeof obj[key] === "string") {
      obj[key] = obj[key].replace(/<\/?[^>]+(>|$)/g, "").trim();
    } else if (typeof obj[key] === "object") {
      cleanObject(obj[key]);
    }
  }
  return obj;
};

export const sanitizeRequest = (req, _res, next) => {
  if (req.body) cleanObject(req.body);
  if (req.query) cleanObject(req.query);
  if (req.params) cleanObject(req.params);
  next();
};

export const errorHandler = (err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
};