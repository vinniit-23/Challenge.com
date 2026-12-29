import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";
import asyncHandler from "../utils/asyncHandler.js";
import mongoose from "mongoose";
import {
  MileStoneStatusEnum,
  Challenge_QuestStatusEnum,
  StatusEnum,
} from "../utils/constants.js";
import milestoneProgressionsModel from "../models/milestoneProgression.model.js";
import milestoneModel from "../models/milestones.model.js";
import challengeModel from "../models/challenges.model.js";
import questModel from "../models/quests.model.js";
import challengeParticipationModel from "../models/challengeParticipations.model.js";
import questParticipationModel from "../models/questParticipations.model.js";

const updateMilestone = asyncHandler(async (req, res) => {
  const { challengeId } = req.params;
  const { milestoneId } = req.body;

  const participation = await participationModel.findOne({
    challengeId: challengeId,
    questId: questId,
    user: new mongoose.Types.ObjectId(req.user._id),
  });

  if (!participation) {
    throw new ApiError(404, "participation not found");
  }

  const completeMilestone = await milestoneProgressionsModel.findOneAndUpdate(
    {
      participationId: participation._id,
      challengeId: challengeId,
      milestoneId: milestoneId,
    },
    {
      status: MileStoneStatusEnum.COMPLETED,
    },
    {
      new: true,
    },
  );

  if (!completeMilestone) {
    throw new ApiError(400, "milestone updation failed");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(204, completeMilestone, "milestone updated successfully"),
    );
});

// user completed milestone in challenge
const getUserCompletedMilestone = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    throw new ApiError(403, "forbidden error");
  }

  const userCompletedMilestones = await milestoneProgressionsModel.find({
    status: MileStoneStatusEnum.COMPLETED,
  });

  if (!userCompletedMilestones) {
    throw new ApiError(404, "Milestone not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        userCompletedMilestones,
        "Completed milestone fecthed successfully",
      ),
    );
});

const getChallengeCompletedMilestone = asyncHandler(async (req, res) => {
  const userId = req.user?._id;
  const { challengeId } = req.params;

  if (!userId) {
    throw new ApiError(403, "forbidden error");
  }
  if (!challengeId) {
    throw new ApiError(404, "challengeId is missing");
  }

  const participation = await challengeParticipationModel.findOne({
    user: new mongoose.Types.ObjectId(userId),
    challengeId: new mongoose.Types.ObjectId(challengeId),
  });

  const userChallengeCompletedMilestones =
    await milestoneProgressionsModel.find({
      status: MileStoneStatusEnum.COMPLETED,
      participationId: participation?._id,
    });

  if (!userChallengeCompletedMilestones) {
    throw new ApiError(404, "Milestone not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        userChallengeCompletedMilestones,
        "challenge Completed milestone fecthed successfully",
      ),
    );
});

const completeMilestone = async (req, res) => {
  /**
   * check milestone id
   * check milestone
   * check challenge
   * check for the milestone progression document (whether it exists or not)
   * check ChallengeParticipation (ensure authorization)
   * check if challenge is part of quest or not
   * if yes then check quest
   * check questParticipation (ensure authorization)
   * complete milestone (update status to complete)
   * check all mistones of the challenge
   * if(all milestones are completed) complete challenge
   * if(challenge is part of quest then)
   * check for all challenges of the quest
   * if(all challenges are completed) complete quest.
   *
   * use transaction with milestone updation
   *
   */
  const session = await mongoose.startSession();
  try {
    const { milestoneId } = req?.params;
    const userId = new mongoose.Types.ObjectId(req?.user?._id);

    if (!milestoneId || !mongoose.isValidObjectId(milestoneId)) {
      throw new ApiError(
        400,
        "milestoneId is missing or milestoneid is invalid",
      );
    }

    const result = await session.withTransaction(async () => {
      const milestone = await milestoneModel
        .findById(milestoneId)
        .session(session);
      if (!milestone) {
        throw new ApiError(404, "milestone not found");
      }

      const challenge = await challengeModel
        .findById(milestone?.challengeId)
        .session(session);
      if (!challenge) {
        throw new ApiError(
          404,
          "challenge not found, milestone is not part of the challenge",
        );
      }
      if (
        challenge.status === Challenge_QuestStatusEnum.CLOSED ||
        challenge?.deadline?.getTime() < new Date().getTime()
      ) {
        // i haven't made any function for closing challenge when deadline is passed
        throw new ApiError(
          400,
          "Challenge is closed or its deadline has passed.",
        );
      }

      let quest = null;
      let questParticipation = null;
      if (challenge.quest) {
        quest = await questModel.findById(challenge.quest).session(session);

        if (!quest) {
          throw new ApiError(404, "associated quest not found");
        }

        // Validate QuestParticipation here.
        questParticipation = await questParticipationModel
          .findOne({
            questId: quest?._id,
            user: userId,
          })
          .session(session);

        if (!questParticipation) {
          throw new ApiError(
            404,
            "quest Participation not found, user is not part of the quest",
          );
        }
      }

      const challengeParticipation = await challengeParticipationModel
        .findOne({
          challengeId: challenge?._id,
          user: userId,
          status: { $in: [StatusEnum.PENDING, StatusEnum.PROGRESS] },
        })
        .session(session);
      if (!challengeParticipation) {
        throw new ApiError(
          404,
          "challenge Participation not found, user is not part of the challenge",
        );
      }
      // if (
      //   challengeParticipation.status !== StatusEnum.PENDING &&
      //   challengeParticipation.status !== StatusEnum.PROGRESS
      // ) {
      //   throw new ApiError(400, "you can't complete this milestone.");
      // }

      const milestoneProgression = await milestoneProgressionsModel
        .findOne({
          milestoneId: new mongoose.Types.ObjectId(milestoneId),
          participationId: challengeParticipation?._id,
        })
        .session(session);
      if (!milestoneProgression) {
        throw new ApiError(
          404,
          "milestone progression document not found, user is not allowed to do any changes",
        );
      }
      // if (milestoneProgression.status === MileStoneStatusEnum.COMPLETED) {
      //   return "milestone already completed";
      // }

      const completedMilestone =
        await milestoneProgressionsModel.findOneAndUpdate(
          {
            milestoneId: new mongoose.Types.ObjectId(milestoneId),
            participationId: challengeParticipation?._id,
            status: {
              $in: [MileStoneStatusEnum.PENDING],
            },
          },
          {
            $set: {
              status: MileStoneStatusEnum.COMPLETED,
            },
          },
          { session, new: true },
        );

      if (!completedMilestone) {
        throw new ApiError(
          404,
          "mileStone not found, unable to update mileStone",
        );
      }

      // changing challenge status to progress
      if (challengeParticipation.status === StatusEnum.PENDING) {
        await challengeParticipationModel.findOneAndUpdate(
          {
            _id: challengeParticipation?._id,
            status: StatusEnum.PENDING,
          },
          {
            status: StatusEnum.PROGRESS,
          },
          {
            session,
            new: true,
          },
        );
      }

      // changing quest status to progress
      if (questParticipation) {
        if (questParticipation.status === StatusEnum.PENDING) {
          await questParticipationModel.findOneAndUpdate(
            {
              _id: questParticipation?._id,
              status: StatusEnum.PENDING,
            },
            {
              status: StatusEnum.PROGRESS,
            },
            { session, new: true },
          );
        }
      }

      const updateCompletedMilestone =
        await challengeParticipationModel.findByIdAndUpdate(
          completedMilestone?.participationId,
          {
            $inc: { completedMilestones: 1 },
          },
          { session, new: true },
        );
      if (!updateCompletedMilestone) {
        throw new ApiError(
          404,
          "challenge participation not found, unable to update completedMilestones",
        );
      }

      // check all milestones are completed or not?
      // if yes then complete challenge else do nothing
      let completedChallenge = null;
      if (
        updateCompletedMilestone &&
        updateCompletedMilestone?.totalMilestones ===
          updateCompletedMilestone?.completedMilestones
      ) {
        completedChallenge = await challengeParticipationModel.findOneAndUpdate(
          {
            _id: completedMilestone?.participationId,
            status: { $in: [StatusEnum.PENDING, StatusEnum.PROGRESS] },
          },
          {
            status: StatusEnum.COMPLETED,
          },
          { session, new: true },
        );

        if (!completedChallenge) {
          throw new ApiError(
            404,
            "challenge participation not found, unable to update challenge participation status to completed",
          );
        }
      }

      // check all challenges are completed or not?
      // if yes then mark quest as completed else do nothing
      let completedQuest = null;
      if (completedChallenge && quest) {
        const updateCompletedChallenges =
          await questParticipationModel.findOneAndUpdate(
            {
              questId: quest?._id,
              user: userId,
            },
            {
              $inc: { completedChallenges: 1 },
            },
            { session, new: true },
          );

        if (!updateCompletedChallenges) {
          throw new ApiError(
            404,
            "quest participation not found, unable to update completedChallenges",
          );
        }

        if (
          updateCompletedChallenges &&
          updateCompletedChallenges?.totalChallenges ===
            updateCompletedChallenges?.completedChallenges
        ) {
          completedQuest = await questParticipationModel.findOneAndUpdate(
            {
              questId: quest?._id,
              user: userId,
              status: {
                $in: [StatusEnum.PENDING, StatusEnum.PROGRESS],
              },
            },
            {
              status: StatusEnum.COMPLETED,
            },
            { session, new: true },
          );

          if (!completedQuest) {
            throw new ApiError(404, "Quest not found. unable to update quest");
          }
        }
      }

      return {
        completedMilestone,
        completedChallenge,
        completedQuest,
      };
    });

    if (result === "milestone already completed") {
      return res
        .status(200)
        .json(new ApiResponse(200, null, "mileStone already completed"));
    }

    return res
      .status(200)
      .json(new ApiResponse(200, result, "mileStone completed successfully"));
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    console.error(error);

    throw new ApiError(
      500,
      `Failed to update related documents, all rolled back: ${error.message}`,
    );
  } finally {
    await session.endSession();
  }
};

export {
  updateMilestone,
  getUserCompletedMilestone,
  getChallengeCompletedMilestone,
  completeMilestone,
};
