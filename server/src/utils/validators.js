import { body, param } from "express-validator";

export const nameRule = body("name")
  .trim()
  .isLength({ min: 20, max: 60 })
  .withMessage("Name must be between 20 and 60 characters");

export const addressRule = body("address")
  .trim()
  .notEmpty()
  .withMessage("Address is required")
  .bail()
  .isLength({ max: 400 })
  .withMessage("Address must be at most 400 characters");

export const emailRule = body("email")
  .trim()
  .toLowerCase()
  .isEmail()
  .withMessage("Enter a valid email address");

export const passwordRule = (field = "password") =>
  body(field)
    .isLength({ min: 8, max: 16 })
    .withMessage("Password must be 8 to 16 characters")
    .bail()
    .matches(/[A-Z]/)
    .withMessage("Password needs at least one uppercase letter")
    .bail()
    .matches(/[^A-Za-z0-9]/)
    .withMessage("Password needs at least one special character");

export const ratingValueRule = body("value")
  .isInt({ min: 1, max: 5 })
  .withMessage("Rating must be a whole number from 1 to 5");

export const idParamRule = (name) =>
  param(name).isInt({ min: 1 }).withMessage(`${name} must be a positive number`);
