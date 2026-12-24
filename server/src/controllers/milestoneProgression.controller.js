import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";
import asyncHandler from "../utils/asyncHandler.js";
import participationModel from "../models/participations.model.js";
import { MileStoneStatusEnum } from "../utils/constants.js";
import milestoneProgressionsModel from "../models/milestoneProgression.model.js";
import milestoneModel from "../models/milestones.model.js";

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

const completeMilestone = asyncHandler(async (req, res) => {
  const { milestoneId } = req.params;

  if (!milestoneId) {
    throw new ApiError(404, "milestoneId is missing");
  }

  const milestone = await milestoneModel.findById(milestoneId);

  if (!milestone) {
    throw new ApiError(404, "milestone not found");
  }

  if (milestone) {
    const existingChallenge = await challengeModel.findById(
      milestone.challengeId,
    );
    if (!existingChallenge) {
      throw new ApiError(404, "challenge not found");
    }
    if (existingChallenge.createdBy?.toString() !== req.user?._id.toString()) {
      throw new ApiError(403, "You cannot update milestone to the challenge");
    }
  }

  const completedMilestone = await milestoneProgressionsModel.findOneAndUpdate(
    { milestoneId: new mongoose.Types.ObjectId(milestoneId) },
    {
      $set: {
        status: MileStoneStatusEnum.COMPLETED,
      },
    },
  );

  if (!completedMilestone) {
    throw new ApiError(404, "mileStone not found, unable to update mileStone");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        completedMilestone,
        "mileStone completed successfully",
      ),
    );
});

export {
  updateMilestone,
  getUserCompletedMilestone,
  getChallengeCompletedMilestone,
  completeMilestone,
};
