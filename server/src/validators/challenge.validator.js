import { body } from "express-validator";

const challengeCreationValidation = () => {
  return [
    body("title").trim().notEmpty().withMessage("Title is required"),
    body("goal").trim().notEmpty().withMessage("goal is required"),
    body("entryDate")
      .notEmpty()
      .withMessage("entry is required")
      .isISO8601()
      .withMessage("entry Date must be in date format"),
    body("deadline")
      .notEmpty()
      .withMessage("entry is required")
      .isISO8601()
      .withMessage("deadline must be in date format"),
  ];
};

const challengeUpdationValidation = () => {
  return [
    body("title").optional().trim().notEmpty().withMessage("Title is required"),
    body("goal").optional().trim().notEmpty().withMessage("goal is required"),
    body("deadline")
      .optional()
      .notEmpty()
      .withMessage("entry is required")
      .isISO8601()
      .withMessage("deadline must be in date format"),
  ];
};

export { challengeCreationValidation, challengeUpdationValidation };
