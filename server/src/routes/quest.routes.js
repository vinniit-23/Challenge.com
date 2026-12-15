import Router from "express";
import {
  completeQuest,
  createQuest,
  deleteQuest,
  getAllQuests,
  getQuestById,
  getUserCreatedQuests,
  getUserJoinedQuests,
  updateQuest,
  getUserCompletedQuests,
  getUserQuests,
} from "../controllers/quest.controller.js";
import {
  questCreationValidation,
  questUpdationValidation,
} from "../validators/quest.validator.js";
import validate from "../middlewares/validation.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

/**  remaining apis to check
 
 get user quest, get user completed quest, get user joined quest, get user created quest
*/

// secured Routes
router.route("/quests").get(verifyJWT, getAllQuests);
router
  .route("/create-quest")
  .post(verifyJWT, questCreationValidation(), validate, createQuest);
router
  .route("/update/:questId")
  .patch(verifyJWT, questUpdationValidation(), validate, updateQuest);
router.route("/complete/:questId").patch(verifyJWT, completeQuest);
router.route("/delete/:questId").delete(verifyJWT, deleteQuest);
router.route("/quests/:questId").get(verifyJWT, getQuestById);
router.route("/user/quests/created").get(verifyJWT, getUserCreatedQuests);
router.route("/user/quests/joined").get(verifyJWT, getUserJoinedQuests);
router.route("/user/quests/completed").get(verifyJWT, getUserCompletedQuests);
router.route("/user/quests").get(verifyJWT, getUserQuests);
export default router;
