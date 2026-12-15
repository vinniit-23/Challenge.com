import { body } from "express-validator";

const userRegistrationValidation = () => {
  return [
    body("username")
      .trim()
      .notEmpty()
      .withMessage("Username is requrired")
      .isLength({ min: 3 })
      .withMessage("Username must be greater than 3 letters or digit"),
    body("password")
      .trim()
      .notEmpty()
      .withMessage("Password is required")
      .isLength({ min: 6 })
      .withMessage("password length must be greater than 6 digits"),
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Email format is invalid"),
  ];
};

const userLoginValidation = () => {
  return [
    body("username")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("useranme is required")
      .isLength({ min: 3 })
      .withMessage("username length must be greater than 3 digits and letter"),

    body("email")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("email is required")
      .isEmail("email format is not valid"),
    body("password")
      .trim()
      .notEmpty()
      .withMessage("password is required")
      .isLength({ min: 6 })
      .withMessage("password length must be greater than 6 digits"),
  ];
};

const forgetPasswordvalidation = () => {
  return [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Email format is not valid"),
  ];
};

const resetPasswordvalidation = () => {
  return [
    body("newPassword")
      .trim()
      .notEmpty()
      .withMessage("new password is required")
      .isLength({ min: 6 })
      .withMessage("passwrod length must be greater than 6 digits"),
    body("confirmPassword")
      .trim()
      .notEmpty()
      .withMessage("confirm password can't be empty")
      .isLength({ min: 6 })
      .withMessage("password length must be greater than 6 digits"),
  ];
};

const changePasswordValidation = () => {
  return [
    body("oldPassword")
      .trim()
      .notEmpty()
      .withMessage("old password is required")
      .isLength({ min: 6 })
      .withMessage("password length must be greater than 6 digits"),

    body("newPassword")
      .trim()
      .notEmpty()
      .withMessage("new passwrod is required ")
      .isLength({ min: 6 })
      .withMessage("password length must be greater than 6 digits"),
  ];
};

export {
  userRegistrationValidation,
  userLoginValidation,
  forgetPasswordvalidation,
  resetPasswordvalidation,
  changePasswordValidation,
};
