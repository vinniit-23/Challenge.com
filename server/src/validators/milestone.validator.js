import { body } from "express-validator";

const MilestoneCreationValidation = () => {
  return [
    body("title").trim().notEmpty().withMessage("Title is required"),
    body("description")
      .trim()
      .notEmpty()
      .withMessage("description is required"),
  ];
};
const MilestoneUpdationValidation = () => {
  return [
    body("title").optional().trim().notEmpty().withMessage("Title is required"),
    body("description")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("description is required"),
  ];
};

export { MilestoneCreationValidation, MilestoneUpdationValidation };
