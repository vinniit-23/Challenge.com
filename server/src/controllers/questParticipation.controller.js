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

export { createQuestParticipation, dropQuestParticipantion };
