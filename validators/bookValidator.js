const { body, param } = require("express-validator");
const mongoose = require("mongoose");

const addBookValidator = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required."),

  body("author")
    .trim()
    .notEmpty()
    .withMessage("Author is required."),

  body("isbn")
    .trim()
    .notEmpty()
    .withMessage("ISBN is required."),

  body("category")
    .trim()
    .notEmpty()
    .withMessage("Category is required."),

  body("quantity")
    .notEmpty()
    .withMessage("Quantity is required.")
    .isInt({ min: 0 })
    .withMessage("Quantity must be a non-negative number."),

  body("availableQuantity")
    .notEmpty()
    .withMessage("Available quantity is required.")
    .isInt({ min: 0 })
    .withMessage("Available quantity must be a non-negative number.")
    .custom((value, { req }) => {
      if (parseInt(value) > parseInt(req.body.quantity)) {
        throw new Error(
          "Available quantity cannot be greater than total quantity."
        );
      }
      return true;
    }),
];

const updateBookValidator = [
  body("title")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Title cannot be empty."),

  body("author")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Author cannot be empty."),

  body("isbn")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("ISBN cannot be empty."),

  body("category")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Category cannot be empty."),

  body("quantity")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Quantity must be a non-negative number."),

  body("availableQuantity")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Available quantity must be a non-negative number."),
];

// Reusable middleware to validate MongoDB ObjectId in route params
const validateObjectId = (paramName = "id") => {
  return param(paramName)
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error("Invalid ID format.");
      }
      return true;
    });
};

module.exports = { addBookValidator, updateBookValidator, validateObjectId };