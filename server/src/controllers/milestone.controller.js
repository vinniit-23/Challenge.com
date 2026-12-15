import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";
import asyncHandler from "../utils/asyncHandler.js";
import milestoneModel from "../models/milestones.model.js"
import { MileStoneStatusEnum, ModelEnum } from "../utils/constants.js";
import mongoose from "mongoose";
import challengeModel from "../models/challenges.model.js";

// challenge milestone, user completed milestone, challenge completed milestone, get all milestone, get milestone of active challenge

const createMilestone = asyncHandler(async (req, res) => {
  const { challengeId } = req.params;
  const { title, description, status = MileStoneStatusEnum.PENDING } = req.body;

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
    status,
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

  // this will give errors or more exactly it will not give expected output, and the solution will be easy, i have to create stage1 and user lookup then i will be create stage 2 and use addfield and third and last one i will be creating stage 3 and using match on challenge created field. i can also use one more stage between stage 2 and stage 3 which will be projecting the needed field
  const usersAllMilestone = await milestoneModel.aggregate([
    {
      $lookup: {
        from: ModelEnum.CHALLENGE,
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
  ]);

  if (!usersAllMilestone) {
    throw new ApiError(404, "Challenges not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { milestone: usersAllMilestone },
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

  if (!milestoneId) {
    throw new ApiError(404, "milestoneId is missing");
  }

  const { title, description, status } = req.body;

  const updatedMilestone = await milestoneModel.findByIdAndUpdate(
    new mongoose.Types.ObjectId(milestoneId),
    {
      $set: {
        title: title,
        description: description,
        status: status,
      },
    },
  );

  if (!updatedMilestone) {
    throw new ApiError(404, "mileStone not found, unable to update mileStone");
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

  const deletedMilestone = await milestoneModel.findByIdAndDelete(
    new mongoose.Types.ObjectId(milestoneId),
  );

  if (!deletedMilestone) {
    throw new ApiError(404, "mileStone not found, unable to update mileStone");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, deleteMilestone, "mileStone deleted successfully"),
    );
});

const completeMilestone = asyncHandler(async (req, res) => {
  const { milestoneId } = req.params;

  if (!milestoneId) {
    throw new ApiError(404, "milestoneId is missing");
  }

  let { status = MileStoneStatusEnum.COMPLETED } = req.body;
  if (status !== MileStoneStatusEnum.COMPLETED) {
    status = MileStoneStatusEnum.COMPLETED;
  }

  console.log(status);

  const completedMilestone = await milestoneModel.findByIdAndUpdate(
    new mongoose.Types.ObjectId(milestoneId),
    {
      $set: {
        status: status,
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

// this will tell user active milestone
const getMilestoneOfActiveChallenge = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    throw new ApiError(403, "forbidden error");
  }

  const userActiveMilestones = await milestoneModel.find({
    status: MileStoneStatusEnum.PROGRESS,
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

const getUserCompletedMilestone = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    throw new ApiError(403, "forbidden error");
  }

  const userCompletedMilestones = await milestoneModel.find({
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

  const userChallengeCompletedMilestones = await milestoneModel.find({
    status: MileStoneStatusEnum.COMPLETED,
    challengeId: new mongoose.Types.ObjectId(challengeId),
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

export {
  createMilestone,
  getUsersAllMilestone,
  getMilestoneById,
  updateMilestone,
  deleteMilestone,
  completeMilestone,
  getUserCompletedMilestone,
  getChallengeCompletedMilestone,
  getChallengeMilestone,
  getMilestoneOfActiveChallenge,
};
