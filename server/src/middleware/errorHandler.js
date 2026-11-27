export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {

  if (err.code === "P2002") {
    return res.status(409).json({ message: "That email is already in use" });
  }
  if (err.code === "P2025") {
    return res.status(404).json({ message: "Record not found" });
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Request body is not valid JSON" });
  }

  const status = err.status || 500;
  if (status >= 500) console.error(err);

  res.status(status).json({
    message: status >= 500 ? "Something went wrong on our side" : err.message,
  });
}
