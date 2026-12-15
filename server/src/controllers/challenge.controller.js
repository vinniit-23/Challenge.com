import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";
import asyncHandler from "../utils/asyncHandler.js";
import challengeModel from "../models/challenges.model.js";
import milestoneModel from "../models/milestones.model.js";
import participationModel from "../models/participations.model.js";
import questModel from "../models/quests.model.js";
import mongoose from "mongoose";
import { TypeEnum, ModelEnum, StatusEnum } from "../utils/constants.js";

// here is one problem i haven't defined any routes which lets quests to create challenge, it will create problems
const createChallenge = asyncHandler(async (req, res) => {
  const {
    title,
    goal,
    entryDate = Date.now(),
    deadline,
    type = TypeEnum.PERSONAL,
    questId,
  } = req.body;

  if (!title || !goal || !deadline || !entryDate) {
    throw new ApiError(
      400,
      "title, goal, entryDate, deadline,type is required",
    );
  }

  let quest = null;

  if (questId) {
    const existingQuest = await questModel.findById(questId);
    if (!existingQuest) {
      throw new ApiError(404, "Quest not found");
    }
    if (existingQuest.createdBy?.toString() !== req.user?._id.toString()) {
      throw new ApiError(403, "You cannot add challenge to the quest");
    }
    quest = existingQuest._id;
  }

  const challenge = await challengeModel.create({
    title,
    goal,
    entryDate,
    deadline,
    type,
    createdBy: req.user?._id,
    quest: quest,
  });

  if (!challenge) {
    throw new ApiError(
      500,
      "Internal server error something went wrong during creation of challenge",
    );
  }

  return res
    .status(201)
    .json(new ApiResponse(201, challenge, "Challenge created successfully"));
});

// Get all public challenges
const getAllChallenges = asyncHandler(async (req, res) => {
  const challenges = await challengeModel.find({
    type: TypeEnum.PUBLIC,
  });

  console.log("challenges: ", challenges);

  if (!challenges) {
    throw new ApiError(
      500,
      "Internal Server Error, unable to fetch challenges",
    );
  }

  return res
    .status(200)
    .json(new ApiResponse(200, challenges, "challenges fetched successfully"));
});

// this controller have one issue it is not checking for the input
const updateChallenge = asyncHandler(async (req, res) => {
  const { challengeId } = req.params;

  if (!challengeId) {
    throw new ApiError(400, "Challenge Id is missing");
  }

  const { title, goal, deadline, type } = req.body;

  const challenge = await challengeModel.findById(challengeId);

  if (!challenge) {
    throw new ApiError(404, "challenge not found");
  }

  if (challenge.createdBy?.toString() !== req.user?._id.toString()) {
    throw new ApiError(403, "You cannot update this challenge");
  }

  const updatedChallenge = await challengeModel.findByIdAndUpdate(
    new mongoose.Types.ObjectId(challengeId),
    {
      $set: {
        title: title,
        goal: goal,
        deadline: deadline,
        type: type,
      },
    },
    { new: true },
  );

  return res
    .status(200)
    .json(
      new ApiResponse(204, updatedChallenge, "Challenge updated successfully"),
    );
});

const deleteChallenge = asyncHandler(async (req, res) => {
  const { challengeId } = req.params;

  if (!challengeId) {
    throw new ApiError(400, "Challenge Id is missing");
  }

  const challenge = await challengeModel.findById(challengeId);

  if (!challenge) {
    throw new ApiError(404, "challenge not found");
  }

  if (challenge.createdBy?.toString() !== req.user?._id.toString()) {
    throw new ApiError(403, "You cannot delete this challenge");
  }

  const deletedChallenge = await challengeModel.findByIdAndDelete(
    new mongoose.Types.ObjectId(challengeId),
  );

  return res
    .status(204)
    .json(
      new ApiResponse(204, deleteChallenge, "Challenge deleted successfully"),
    );
});

// Have to check this, if error occurred then the culprit will be aggregation
const getChallengeById = asyncHandler(async (req, res) => {
  const { challengeId } = req.params;

  if (!challengeId) {
    throw new ApiError(400, "Challenge Id is missing from the params");
  }

  // const challenge = await challengeModel.findById(challengeId);
  const challenge = await challengeModel.aggregate([
    {
      $match: {
        _id: new mongoose.Types.ObjectId(challengeId),
      },
    },
    {
      $lookup: {
        from: "milestones",
        foreignField: "challengeId",
        localField: "_id",
        as: "milestones",
      },
    },
    // {
    //   $addFields: {
    //     milestones: {
    //       $arrayElemAt: ["$milestones", 0],
    //     },
    //   },
    // },
  ]);

  console.log("challenge: ", challenge);

  if (!challenge) {
    throw new ApiError(404, "challenge not found, unable to fetch challenge");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, challenge, "challenge fetched successfully"));
});

const getUserCreatedChallenges = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    throw new ApiError(401, "Unauthourised error");
  }

  const userCreatedChallenges = await challengeModel.find({
    createdBy: new mongoose.Types.ObjectId(userId),
  });

  if (!userCreatedChallenges) {
    throw new ApiError(404, "Challenges not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { challenges: userCreatedChallenges },
        "challenges fecthed successfully",
      ),
    );
});

const getUserJoinedChallenges = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    throw new ApiError(401, "Unauthourised error");
  }

  const userJoinedChallenges = await participationModel.find({
    onModel: ModelEnum.CHALLENGE,
    user: new mongoose.Types.ObjectId(userId),
  });

  if (!userJoinedChallenges) {
    throw new ApiError(404, "Challenges not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { challenges: userJoinedChallenges },
        "challenges fecthed successfully",
      ),
    );
});

const getUserCompletedChallenges = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    throw new ApiError(401, "Unauthourised error");
  }

  const userCompletedChallenges = await participationModel.find({
    onModel: ModelEnum.CHALLENGE,
    status: StatusEnum.COMPLETED,
  });

  if (!userCompletedChallenges) {
    throw new ApiError(404, "Challenges not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { challenges: userCompletedChallenges },
        "challenges fecthed successfully",
      ),
    );
});

// i will see how i can implement this function, as it required some brain storming, like how i will getting user challenge as i want challenges where all user challenges includes its personal, private and public one more thing how i will be writing the query as i have user joined challenge in partcipations and user created challenge in challenges, one way is userjoinedchallenge + usercreatedchallenge = userchallenges. i am going to implement this.
const getUserChallenges = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    throw new ApiError(401, "Unauthourised error");
  }

  // const userJoinedChallenges = await participationModel.find({
  //   onModel: ModelEnum.CHALLENGE,
  //   user: new mongoose.Types.ObjectId(userId),
  // });

  let userJoinedChallenges = await participationModel.aggregate([
    {
      $match: {
        onModel: ModelEnum.CHALLENGE,
        user: new mongoose.Types.ObjectId(userId),
      },
    },
    {
      $lookup: {
        from: ModelEnum.CHALLENGE,
        foreignField: "_id",
        localField: "modelId",
        as: "challenges",
      },
    },
    {
      $project: {
        challenges: {
          _id: 1,
        },
      },
    },
  ]);

  //  There is a problem, i don't know how does aggregate returns the output whether as a json or an array so the below concatenation can be fails. we will check this on time when we are testing the apis
  // userJoinedChallenges=userJoinedChallenges.keys(userJoinedChallenges).map((key)=>(await challengeModel.findById(key)))

  const userCreatedChallenges = await challengeModel.find({
    createdBy: new mongoose.Types.ObjectId(userId),
  });

  // there is one problem/issue the data isn't consistent, userjoined coonsist different field whie user created consist different field for that i have to use aggregation on user joined challenges.
  const userChallenges = [...userJoinedChallenges, ...userCreatedChallenges];

  if (!userChallenges) {
    throw new ApiError(404, "Challenges not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { challenges: userChallenges },
        "challenges fecthed successfully",
      ),
    );
});

// same thing happend to this, the question is that how i will be completing the challenge whether time is over or the creator will complete the challenge
//  for this time complete challenge will be work as i will be checking in the frontend whether current time is equal to the deadline if it is yes then trigger complete challenge api. so this means when frontend call this api then i have to update challenge doecument and set iscomplete true.
const completeChallenge = asyncHandler(async (req, res) => {
  const { challengeId } = req.params;

  if (!challengeId) {
    throw new ApiError(404, "challenge Id is required");
  }

  if (!mongoose.Types.ObjectId.isValid(challengeId)) {
    throw new ApiError(400, "Invalid challenge Id");
  }

  const challenge = await challengeModel.findById(challengeId);

  if (!challenge) {
    throw new ApiError(404, "challenge not found");
  }

  if (challenge.createdBy?.toString() !== req.user?._id.toString()) {
    throw new ApiError(403, "You cannot complete this challenge");
  }

  const challengeComplete = await challengeModel.findByIdAndUpdate(
    new mongoose.Types.ObjectId(challengeId),
    {
      isEnded: true,
    },
    { new: true },
  );

  return res
    .status(200)
    .json(
      new ApiResponse(204, challengeComplete, "challenge updated sucessfully"),
    );
});

export {
  createChallenge,
  getAllChallenges,
  getChallengeById,
  updateChallenge,
  deleteChallenge,
  getUserCreatedChallenges,
  getUserJoinedChallenges,
  getUserCompletedChallenges,
  getUserChallenges,
  completeChallenge,
};
