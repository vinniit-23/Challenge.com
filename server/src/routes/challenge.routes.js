import Router from "express";
import {
  deleteChallenge,
  createChallenge,
  getAllChallenges,
  getChallengeById,
  updateChallenge,
  completeChallenge,
  getUserCreatedChallenges,
  getUserJoinedChallenges,
  getUserCompletedChallenges,
  getUserChallenges,
} from "../controllers/challenge.controller.js";
import {
  challengeCreationValidation,
  challengeUpdationValidation,
} from "../validators/challenge.validator.js";
import validate from "../middlewares/validation.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// secured Routes
router.route("/challenges").get(verifyJWT, getAllChallenges); // Get all public challenges
// router.route("/").get(verifyJWT, getAllChallenges);
router
  .route("/create-challenge")
  .post(verifyJWT, challengeCreationValidation(), validate, createChallenge);
router
  .route("/update/:challengeId")
  .patch(verifyJWT, challengeUpdationValidation(), validate, updateChallenge);
router.route("/complete/:challengeId").patch(verifyJWT, completeChallenge);
router.route("/delete/:challengeId").delete(verifyJWT, deleteChallenge);
router.route("/challenges/:challengeId").get(verifyJWT, getChallengeById); //✅
router
  .route("/user/challenges/created")
  .get(verifyJWT, getUserCreatedChallenges);
router.route("/user/challenges/joined").get(verifyJWT, getUserJoinedChallenges);
router
  .route("/user/challenges/completed")
  .get(verifyJWT, getUserCompletedChallenges);
router.route("/user/challenges").get(verifyJWT, getUserChallenges);
export default router;

/**
 * Checked get all challenges (public challenges)
 * checked get challenge by id
 */
