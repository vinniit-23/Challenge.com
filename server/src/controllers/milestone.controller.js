import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";
import asyncHandler from "../utils/asyncHandler.js";
import milestoneModel from "../models/milestones.model.js";
import {
  Challenge_QuestStatusEnum,
  StatusEnum,
} from "../utils/constants.js";
import mongoose from "mongoose";
import challengeModel from "../models/challenges.model.js";
import challengeParticipationModel from "../models/challengeParticipations.model.js";

// challenge milestone, user completed milestone, challenge completed milestone, get all milestone, get milestone of active challenge
const createMilestone = asyncHandler(async (req, res) => {
  const { challengeId } = req.params;
  const { title, description } = req.body;

  if (!title || !description) {
    throw new ApiError(400, "title, description is required");
  }
  console.log("challenge Id: ", challengeId);

  let challenge = null;

  if (challengeId) {
    const existingChallenge = await challengeModel.findById(
      new mongoose.Types.ObjectId(challengeId),
    );
    if (!existingChallenge) {
      throw new ApiError(404, "challenge not found");
    }
    if (existingChallenge.createdBy?.toString() !== req.user?._id.toString()) {
      throw new ApiError(403, "You cannot add milestone to the challenge");
    }
    challenge = existingChallenge._id;
  }

  const milestone = await milestoneModel.create({
    title,
    description,
    challengeId: challenge,
  });

  if (!milestone) {
    throw new ApiError(
      500,
      "Internal server error something went wrong during creation of milestone",
    );
  }

  return res
    .status(201)
    .json(new ApiResponse(201, milestone, "milestone created successfully"));
});

// get all users milestone as per challenge, this controller will help those when user is joined in multiple challenge and quest and he have to track down all the milestone as per the challenge. this will include all milestone
const getUsersAllMilestone = asyncHandler(async (req, res) => {
  const userId = req.user?._id;
  if (!userId) {
    throw new ApiError(401, "Unauthourised error");
  }
  /**
   * participation -> challenges -> milestone.
   */

  const userParticipation = await challengeParticipationModel.distinct(
    "challengeId",
    {
      user: new mongoose.Types.ObjectId(req.user?._id),
    },
  );

  const userAllMilestone = await milestoneModel.find({
    challengeId: { $in: userParticipation },
  });

  if (!userAllMilestone) {
    throw new ApiError(501, "Something went wrong during database retreival");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { milestone: userAllMilestone },
        "challenges fecthed successfully",
      ),
    );
});

const getMilestoneById = asyncHandler(async (req, res) => {
  const { milestoneId } = req.params;

  if (!milestoneId) {
    throw new ApiError(404, "milestoneId is missing");
  }

  const milestone = await milestoneModel.findById(
    new mongoose.Types.ObjectId(milestoneId),
  );

  if (!milestone) {
    throw new ApiError(404, "milestone not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, milestone, "Milestone fetched successfully"));
});

const updateMilestone = asyncHandler(async (req, res) => {
  const { milestoneId } = req.params;
  const { title, description } = req.body;

  if (!milestoneId) {
    throw new ApiError(404, "milestoneId is missing");
  }

  const milestone = await milestoneModel.findById(milestoneId);

  if (!milestone) {
    throw new ApiError(404, "Milestone not found");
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

  const updatedMilestone = await milestoneModel.findByIdAndUpdate(
    new mongoose.Types.ObjectId(milestoneId),
    {
      $set: {
        title: title,
        description: description,
      },
    },
  );

  if (!updatedMilestone) {
    throw new ApiError(501, "Something went wrong during updation in database");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, updatedMilestone, "mileStone updated successfully"),
    );
});

const deleteMilestone = asyncHandler(async (req, res) => {
  const { milestoneId } = req.params;

  if (!milestoneId) {
    throw new ApiError(404, "milestoneId is missing");
  }

  const milestone = await milestoneModel.findById(milestoneId);

  if (!milestone) {
    throw new ApiError(404, "Milestone not found");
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

  const deletedMilestone = await milestoneModel.findByIdAndDelete(
    new mongoose.Types.ObjectId(milestoneId),
  );

  if (!deletedMilestone) {
    throw new ApiError(
      501,
      "Something went wrong during deletion in database operation",
    );
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, deleteMilestone, "mileStone deleted successfully"),
    );
});

const getChallengeMilestone = asyncHandler(async (req, res) => {
  const { challengeId } = req.params;

  if (!challengeId) {
    throw new ApiError(400, "Challenge Id is missing from the params");
  }

  const mileStones = await milestoneModel.find({
    challengeId: new mongoose.Types.ObjectId(challengeId),
  });

  if (!mileStones) {
    throw new ApiError(404, "milestones not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        mileStones,
        "Challenge milestones fetched successfully",
      ),
    );
});

const getMilestoneOfActiveChallenge = asyncHandler(async (req, res) => {
  const userId = req.user?._id;
  // progress participation -> open challenge -> milestones
  if (!userId) {
    throw new ApiError(403, "forbidden error");
  }

  let JoinedChallenges = await challengeParticipationModel.distinct(
    "challengeId",
    {
      user: new mongoose.Types.ObjectId(userId),
      status: { $in: [StatusEnum.PENDING, StatusEnum.PROGRESS] },
    },
  );

  const activeChallenges = await challengeModel.find({
    _id: { $in: JoinedChallenges },
    status: Challenge_QuestStatusEnum.OPEN,
  });

  const userActiveMilestones = await milestoneModel.find({
    challengeId: { $in: activeChallenges },
  });

  if (!userActiveMilestones) {
    throw new ApiError(404, "Milestone not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        userActiveMilestones,
        "Active milestone fecthed successfully",
      ),
    );
});

const getUserCreatedMilestones = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    throw new ApiError(401, "Unauthourised error");
  }

  const getUserCreatedMilestone = await milestoneModel.aggregate([
    {
      $lookup: {
        from: "challenges",
        foreignField: "_id",
        localField: "challengeId",
        as: "challenge",
        pipeline: [
          {
            $match: {
              createdBy: new mongoose.Types.ObjectId(userId),
            },
          },
        ],
      },
    },
    {
      $project: {
        _id: 1,
        title: 1,
        description: 1,
      },
    },
  ]);

  if (!getUserCreatedMilestone) {
    throw new ApiError(404, "Challenges not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { milestone: getUserCreatedMilestone },
        "challenges fecthed successfully",
      ),
    );
});
export {
  createMilestone,
  getUsersAllMilestone,
  getMilestoneById,
  updateMilestone,
  deleteMilestone,
  getChallengeMilestone,
  getMilestoneOfActiveChallenge,
  getUserCreatedMilestones,
};
