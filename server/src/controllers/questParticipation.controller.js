//copy participation model

import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";
import asyncHandler from "../utils/asyncHandler.js";

import mongoose from "mongoose";
import { StatusEnum, InvitationEnum } from "../utils/constants.js";
import questParticipationModel from "../models/questParticipations.model.js";
import {
  createQuestChallengeParticipation,
  dropQuestChallengeParticipation,
} from "../services/quest.services.js";

const createQuestParticipation = asyncHandler(async (req, res) => {
  const {
    status = StatusEnum.PENDING,
    invitedBy,
    invitationStatus = InvitationEnum.ACCEPTED,
    joinedAt,
  } = req.body;

  const { questId } = req.params;

  const userId = req.user._id;

  const questParticipant = await questParticipationModel.findOne({
    questId: questId,
    user: new mongoose.Types.ObjectId(userId),
  });

  if (questParticipant) {
    throw new ApiError(400, "User is already joined");
  }

  const questParticipation = await questParticipationModel.create({
    questId: questId,
    user: new mongoose.Types.ObjectId(userId),
    status: status,
    invitedBy: invitedBy,
    invitationStatus: invitationStatus,
    joinedAt: joinedAt,
  });

  if (!questParticipation) {
    throw new ApiError(400, "user is not able to join");
  }

  // const questParticipationId = questParticipation._id;

  await createQuestChallengeParticipation(
    questId,
    joinedAt,
    invitedBy,
    invitationStatus,
    status,
    userId,
    //questParticipationId,
  );

  return res
    .status(201)
    .json(new ApiResponse(201, questParticipation, "user joined successfully"));
});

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
