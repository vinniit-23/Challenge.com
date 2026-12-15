import participationModel from "../models/participations.model.js";
import challengeModel from "../models/challenges.model.js";
import mongoose from "mongoose";
import { StatusEnum } from "../utils/constants.js";
import questParticipationModel from "../models/questParticipations.model.js";
import questModel from "../models/quests.model.js";

const createQuestChallengeParticipation = async (
  questId,
  joinedAt,
  invitedBy,
  invitationStatus,
  status,
  userId,
  // questParticipationId,
) => {
  try {
    const questChallengeParticipant = await participationModel.findOne({
      questId: questId,
      user: new mongoose.Types.ObjectId(req.user._id),
    });

    if (!questChallengeParticipant) {
      throw console.error("Quest challenge participation already exists");
    }

    const questChallenges = await challengeModel.find({ quest: questId });

    for (let index = 0; index < questChallenges.length; index++) {
      const element = questChallenges[index];

      const participant = await participationModel.findOne({
        challengeId: element?._id,
        questId: questId,
        user: new mongoose.Types.ObjectId(userId),
      });

      if (participant) {
        throw console.error(
          "user already joined the challenge without joining the quest",
        );
      }

      const createChallengeParticipation = await participationModel.create({
        // _id: questParticipationId,
        challengeId: challengeId,
        questId: questId,
        user: new mongoose.Types.ObjectId(userId),
        status: status,
        invitedBy: invitedBy,
        invitationStatus: invitationStatus,
        joinedAt: joinedAt,
      });

      if (!createChallengeParticipation) {
        throw new ApiError(
          400,
          "Quest challenge participation creation having a problem",
        );
      }
    }
  } catch (err) {
    console.error(
      "Something went wrong while creating challenge participation for quest",
      err,
    );
  }
};

const dropQuestChallengeParticipation = async (questId) => {
  try {
    const questChallenges = await challengeModel.find({ quest: questId });

    for (let index = 0; index < questChallenges.length; index++) {
      const element = questChallenges[index];

      const participant = await participationModel.findOne({
        challengeId: element?._id,
        questId: questId,
        user: new mongoose.Types.ObjectId(userId),
      });

      if (!participant) {
        throw console.error("user is not joined the quest challenge");
      }

      const droppedparticipantion = await participationModel.findOneAndUpdate(
        {
          challengeId: element?._id,
          user: new mongoose.Types.ObjectId(req.user._id),
        },
        {
          status: StatusEnum.DROPPED,
        },
        {
          new: true,
        },
      );

      if (!droppedparticipantion) {
        throw new ApiError(
          400,
          "Quest challenge participation updation having a problem",
        );
      }
    }
  } catch (error) {
    console.error(
      "Something went wrong while droping challenge participation for quest",
      error,
    );
  }
};

const checkQuestCompletion = async (challengeId, participationId, questId) => {
  const incompleteChallenges = await participationModel.countDocuments({
    challengeId: challengeId,
    questId: questId,
    status: { $ne: StatusEnum.COMPLETED },
  });

  if (incompleteChallenges > 0) {
    return {
      completed: false,
    };
  }

  const quest = await questModel.findById(questId);

  if (quest.endingDate > Date.now()) {
    const updateStatusToCompleted =
      await questParticipationModel.findOneAndUpdate(
        {
          questId: questId,
          user: new mongoose.Types.ObjectId(req.user._id),
        },
        {
          status: StatusEnum.COMPLETED,
        },
        {
          new: true,
        },
      );

    if (!updateStatusToCompleted) {
      throw new ApiError(404, "participant not updated");
    }

    return {
      completed: true,
      participationCompleted: updateStatusToCompleted,
      participationId: updateStatusToCompleted._id,
    };
  }

  return {
    completed: false,
    reason: "dealine is exceded",
  };
};

export {
  createQuestChallengeParticipation,
  dropQuestChallengeParticipation,
  checkQuestCompletion,
};
