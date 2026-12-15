import { body } from "express-validator";

const questCreationValidation = () => {
  return [
    body("title").trim().notEmpty().withMessage("Title is required"),
    body("description")
      .trim()
      .notEmpty()
      .withMessage("description is required"),
    body("entryDate")
      .notEmpty()
      .withMessage("entry is required")
      .isISO8601()
      .withMessage("entry Date must be in date format"),
    body("endingDate")
      .notEmpty()
      .withMessage("endingDate is required")
      .isISO8601()
      .withMessage("endingDate must be in date format"),
  ];
};
const questUpdationValidation = () => {
  return [
    body("title").optional().trim().notEmpty().withMessage("Title is required"),
    body("description")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("description is required"),
  ];
};

export { questCreationValidation, questUpdationValidation };
