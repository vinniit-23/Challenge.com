import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";
import asyncHandler from "../utils/asyncHandler.js";
import milestoneModel from "../models/milestones.model.js";
import mongoose from "mongoose";
import challengeParticipationModel from "../models/challengeParticipations.model.js";
import { StatusEnum, MileStoneStatusEnum } from "../utils/constants.js";
import questParticipationModel from "../models/questParticipations.model.js";
import challengeModel from "../models/challenges.model.js";
import milestoneProgressionsModel from "../models/milestoneProgression.model.js";
import questModel from "../models/quests.model.js";

const createQuestParticipation = async (req, res) => {
  const session = await mongoose.startSession();

  const { questId } = req.params;
  const userId = req.user?._id;

  try {
    /**
     * Logic:-
     * get session instance and questId and userId
     * Check questid is right or not
     * get check quest present in database or not
     * check if questParticipation already exists or not
     * get all the challenges of the quest and check if quest challenges are empty or not
     * if challenges are empty through error "Challenges not found"
     * check for milestones in the challenge.
     * if milestones are empty then throw error "milestone not found "
     * start transaction
     * create questParticipation
     * create challengeParticipationDocumentToInsert{
     * Putt all the data using challenges and map function
     * }
     * using challengeParticipationDocumentToInsert create challenge participation
     * create milestoneProgressionDocumentToInsert{
     * using milestones array putt all the data required in milestone Progression document creation and in participation field using challengeParticipation document and logic where milestone.challengeId === participation.challengeId
     * }
     * using milestoneProgressionDocumentToInsert create milestone progression document
     * return questparticipation,challengeParticipation and milestoneParticipation
     */
    if (!mongoose.isValidObjectId(questId)) {
      throw new ApiError(401, "QuestId is wrong");
    }

    const quest = await questModel.findById(
      new mongoose.Types.ObjectId(questId),
    );
    if (!quest) {
      throw new ApiError(404, "quest not found");
    }

    const questParticipation = await questParticipationModel.findOne({
      questId: quest?._id,
      user: new mongoose.Types.ObjectId(userId),
    });
    if (questParticipation) {
      throw new ApiError(403, "user is already participant of the quests");
    }

    const challenges = await challengeModel.distinct("_id", {
      quest: quest?._id,
    });
    if (challenges.length === 0) {
      throw new ApiError(404, "Challenges not found");
    }

    const milestones = await milestoneModel.find({
      challengeId: { $in: challenges },
    });
    if (milestones.length === 0) {
      throw new ApiError(404, "milestones not found");
    }

    const result = await session.withTransaction(async () => {
      const [questParticipation] = await questParticipationModel.create(
        [
          {
            questId: new mongoose.Types.ObjectId(questId),
            user: new mongoose.Types.ObjectId(userId),
            status: StatusEnum.PENDING,
            joinedAt: new Date(),
          },
        ],
        { session },
      );

      /** const challengeParticipation = await promise.all(

        *this will return array of promises. eg [promise1, promise2, promise3]
        *now await works on promise not on array.
        *so challengeParticipation will store [promise1, promise2, promise3]. as await will not work
        *that's why we are using promise.all it will convert array of promise [promise1, promise2, promise3] into single promise.
        *now our await will work as it gets promise.
        *lesson await only works on promise. (it waits till promise resolves) and for working with array of promises ([promise1, promise2, promise3]) use promise.all
        * Promise.all() -> Wait for every operation to resolve.




        challenges.map(async (id) => {
          return await challengeParticipationModel.create(
            [
              {
                challengeId: new mongoose.Types.ObjectId(id),
                status: StatusEnum.PENDING,
                joinedAt: new Date(),
                user: new mongoose.Types.ObjectId(userId),
              },
            ],
            { session },
          );
        }),
      );
    */

      const challengeParticipationDocumentToInsert = challenges.map((id) => {
        return {
          challengeId: new mongoose.Types.ObjectId(id),
          status: StatusEnum.PENDING,
          joinedAt: new Date(),
          user: new mongoose.Types.ObjectId(userId),
        };
      });

      const challengeParticipation =
        await challengeParticipationModel.insertMany(
          challengeParticipationDocumentToInsert,
          { session },
        );

      const milestoneProgressionDocumentToInsert = milestones.map(
        (milestone) => {
          return {
            participationId: challengeParticipation.find(
              (participation) =>
                participation?.challengeId.toString() ===
                milestone.challengeId.toString(),
            )?._id,
            status: MileStoneStatusEnum.PENDING,
            milestoneId: milestone?._id,
          };
        },
      );

      const milestoneParticipation =
        await milestoneProgressionsModel.insertMany(
          milestoneProgressionDocumentToInsert,
          { session },
        );

      /**  const milestoneParticipation = await promise.all(
     * milestones.map(async (milestone) => {
        return await milestoneProgressionsModel.create(
          [
            {
              participationId: challengeParticipation.find(
                (participation) =>
                  participation?.challengeId.toString() ===
                  milestone.challengeId.toString(),
              )?._id,
              milestoneId: milestone?._id,
              status: StatusEnum.PENDING,
            },
          ],
          { session },
        );
      })); 
      */

      return {
        questParticipation,
        challengeParticipation,
        milestoneParticipation,
      };
    });

    return res
      .status(201)
      .json(new ApiResponse(201, result, "user joined successfully"));
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    console.error(error);

    throw new ApiError(
      500,
      `Failed to create related documents, all rolled back: ${error.message}`,
    );
  } finally {
    await session.endSession();
  }
};

const dropQuestParticipantion = asyncHandler(async (req, res) => {
  const { questId } = req.params;

  if (!questId) {
    throw new ApiError(400, "questId is missing");
  }

  const participant = await questParticipationModel.findOne({
    questId: questId,
    user: new mongoose.Types.ObjectId(req.user._id),
  });

  if (!participant) {
    throw new ApiError(404, "participant not found");
  }

  const droppedQuestParticipantion =
    await questParticipationModel.findOneAndUpdate(
      {
        questId: questId,
        user: new mongoose.Types.ObjectId(req.user._id),
      },
      {
        status: StatusEnum.DROPPED,
      },
      {
        new: true,
      },
    );

  if (!droppedQuestParticipantion) {
    throw new ApiError(404, "participant not updated");
  }

  await dropQuestChallengeParticipation(questId);

  return res
    .status(200)
    .json(
      new ApiResponse(
        204,
        droppedQuestParticipantion,
        "participation dropped successfully",
      ),
    );
});

// get those where user joined, includes its own created quest
const getUserJoinedQuests = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    throw new ApiError(401, "Unauthourised error");
  }

  const userJoinedQuests = await participationModel.find({
    onModel: ModelEnum.QUESTS,
    user: new mongoose.Types.ObjectId(userId),
  });

  if (!userJoinedQuests) {
    throw new ApiError(404, "quests not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { quests: userJoinedQuests },
        "quests fecthed successfully",
      ),
    );
});

// Get all completed quests by user
const getUserCompletedQuests = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    throw new ApiError(401, "Unauthourised error");
  }

  const userCompletedQuests = await participationModel.find({
    onModel: ModelEnum.QUESTS,
    status: StatusEnum.COMPLETED,
  });

  if (!userCompletedQuests) {
    throw new ApiError(404, "Quests not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { Quests: userCompletedQuests },
        "Quests fecthed successfully",
      ),
    );
});

export {
  createQuestParticipation,
  dropQuestParticipantion,
  getUserJoinedQuests,
  getUserCompletedQuests,
};
