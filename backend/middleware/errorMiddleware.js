import mongoose from "mongoose";

export const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
};

export const errorHandler = (error, req, res, next) => {
  if (error instanceof mongoose.Error.ValidationError) {
    const validationErrors = Object.values(error.errors).reduce(
      (errors, validationError) => {
        errors[validationError.path] = validationError.message;
        return errors;
      },
      {}
    );

    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validationErrors
    });
  }

  if (error instanceof mongoose.Error.CastError) {
    return res.status(400).json({
      success: false,
      message: "Invalid resource ID"
    });
  }

  console.error(error);

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || "Internal server error"
  });
};
