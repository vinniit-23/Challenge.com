import Router from "express";
import {
  completeMilestone,
  createMilestone,
  deleteMilestone,
  getUsersAllMilestone,
  getChallengeCompletedMilestone,
  getChallengeMilestone,
  getMilestoneById,
  getUserCompletedMilestone,
  updateMilestone,
  getMilestoneOfActiveChallenge,
} from "../controllers/milestone.controller.js";
import {
  MilestoneCreationValidation,
  MilestoneUpdationValidation,
} from "../validators/milestone.validator.js";
import validate from "../middlewares/validation.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// secured Routes
router
  .route("/create-milestone/:challengeId")
  .post(verifyJWT, MilestoneCreationValidation(), validate, createMilestone);
router
  .route("/challenge/update/:milestoneId")
  .patch(verifyJWT, MilestoneUpdationValidation(), validate, updateMilestone);
router
  .route("/challenge/complete/:milestoneId")
  .patch(verifyJWT, completeMilestone);
router
  .route("/challenge/delete/:milestoneId")
  .delete(verifyJWT, deleteMilestone);
router.route("/:challengeId").get(verifyJWT, getChallengeMilestone);
router.route("/challenge/:milestoneId").get(verifyJWT, getMilestoneById);
// this have some logical issue check this before deploying the website
router
  .route("/user/:challengeId/milestones/completed")
  .get(verifyJWT, getChallengeCompletedMilestone);
router
  .route("/user/milestones/Active")
  .get(verifyJWT, getMilestoneOfActiveChallenge);
router
  .route("/user/milestones/completed")
  .get(verifyJWT, getUserCompletedMilestone);
router.route("/user/milestones").get(verifyJWT, getUsersAllMilestone);


export default router;
