import { validationResult } from "express-validator";
import ApiError from "../utils/api-error.js";

const validate = async (req, res, next) => {
  const result = validationResult(req);
  console.log(result);
  if (result.isEmpty()) {
    return next();
  }
  // const extractedErrors = result.array().map((err) => {});
  throw new ApiError(422, "Invalid data", result.array());
};

export default validate;
