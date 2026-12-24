import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";
import asyncHandler from "../utils/asyncHandler.js";
import mongoose from "mongoose";
import questModel from "../models/quests.model.js";
import { TypeEnum, Challenge_QuestStatusEnum } from "../utils/constants.js";
import questParticipationModel from "../models/questParticipations.model.js";

const createQuest = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    entryDate = Date.now(),
    endingDate,
    type = TypeEnum.PUBLIC,
    Status = Challenge_QuestStatusEnum.DRAFT,
  } = req.body;

  if (!title || !description || !endingDate || !entryDate) {
    throw new ApiError(400, "title, goal, entryDate, deadline are required");
  }
  const quest = await questModel.create({
    title,
    description,
    entryDate,
    endingDate,
    type,
    status: Status,
    createdBy: new mongoose.Types.ObjectId(req.user._id),
  });

  if (!quest) {
    throw new ApiError(
      500,
      "Internal server error something went wrong during creation of quest",
    );
  }

  return res
    .status(201)
    .json(new ApiResponse(201, quest, "quest created successfully"));
});

// get all public quest available to the application
const getAllQuests = asyncHandler(async (req, res) => {
  const quests = await questModel.find({
    type: TypeEnum.PUBLIC,
  });

  if (!quests) {
    throw new ApiError(
      500,
      "Internal Server Error, unable to fetch challenges",
    );
  }

  return res
    .status(200)
    .json(new ApiResponse(200, quests, "quests fetched successfully"));
});

const getQuestById = asyncHandler(async (req, res) => {
  const { questId } = req.params;

  if (!questId) {
    throw new ApiError(400, "quest Id is missing from the params");
  }

  // console.log(questId);

  const quest = await questModel.aggregate([
    {
      $match: {
        _id: new mongoose.Types.ObjectId(questId),
      },
    },
    {
      $lookup: {
        from: "challenges",
        foreignField: "quest",
        localField: "_id",
        as: "challenges",
      },
    },
    // {
    //   $addFields: {
    //     challenges: {
    //       $arrayElemAt: ["challenges", 0],
    //     },
    //   },
    // },
  ]);

  if (!quest) {
    throw new ApiError(404, "quest not found, unable to fetch challenge");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, quest, "quest fetched successfully"));
});

const updateQuest = asyncHandler(async (req, res) => {
  const { questId } = req.params;

  if (!questId) {
    throw new ApiError(400, "quest Id is missing");
  }

  const { title, description, endingDate, type, Status } = req.body;

  const quest = await questModel.findById(questId);

  if (!quest) {
    throw new ApiError(404, "quest not found");
  }

  if (quest.createdBy?.toString() !== req.user?._id.toString()) {
    throw new ApiError(403, "You cannot update this quest");
  }

  const updatedQuest = await questModel.findByIdAndUpdate(
    new mongoose.Types.ObjectId(questId),
    {
      $set: {
        title: title,
        description: description,
        endingDate: endingDate,
        type: type,
        status: Status,
      },
    },
  );

  return res
    .status(200)
    .json(new ApiResponse(200, updatedQuest, "Quest updated successfully"));
});

const deleteQuest = asyncHandler(async (req, res) => {
  const { questId } = req.params;

  if (!questId) {
    throw new ApiError(400, "quest Id is missing");
  }

  const quest = await questModel.findById(questId);

  if (!quest) {
    throw new ApiError(404, "quest not found");
  }

  if (quest.createdBy?.toString() !== req.user?._id.toString()) {
    throw new ApiError(403, "You cannot delete this quest");
  }

  const deletedQuest = await questModel.findByIdAndDelete(
    new mongoose.Types.ObjectId(questId),
  );

  return res
    .status(200)
    .json(new ApiResponse(200, deletedQuest, "quest deleted successfully"));
});

const closeQuest = asyncHandler(async (req, res) => {
  const { questId } = req.params;

  if (!questId) {
    throw new ApiError(404, "Quest Id is required");
  }

  const quest = await questModel.findById(questId);

  if (!quest) {
    throw new ApiError(404, "quest not found");
  }

  if (quest.createdBy?.toString() !== req.user?._id.toString()) {
    throw new ApiError(403, "You cannot complete this quest");
  }

  const completeQuest = await questModel.findByIdAndUpdate(
    new mongoose.Types.ObjectId(questId),
    {
      status: Challenge_QuestStatusEnum.CLOSED,
    },
    { new: true },
  );

  return res
    .status(204)
    .json(new ApiResponse(204, completeQuest, "quest updated sucessfully"));
});

// get those quest which user is created
const getUserCreatedQuests = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    throw new ApiError(401, "Unauthourised error");
  }

  const userCreatedQuest = await questModel.find({
    createdBy: new mongoose.Types.ObjectId(userId),
  });

  if (!userCreatedQuest) {
    throw new ApiError(404, "Quest not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { Quest: userCreatedQuest },
        "Quests fecthed successfully",
      ),
    );
});

// get all quest of users, which he created and joined
const getUserQuests = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    throw new ApiError(401, "Unauthourised error");
  }

  // const userJoinedQuests = await participationModel.find({
  //   onModel: ModelEnum.QUESTS,
  //   user: new mongoose.Types.ObjectId(userId),
  // });

  let userJoinedQuests = await questParticipationModel.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
      },
    },
    {
      $lookup: {
        from: "quests",
        foreignField: "_id",
        localField: "questId",
        as: "quests",
      },
    },
    {
      $replaceRoot: { newRoot: "$quests" },
    },
  ]);

  //  There is a problem, i don't know how does aggregate returns the output whether as a json or an array so the below concatenation can be fails. we will check this on time when we are testing the apis
  // userJoinedQuests=userJoinedQuests.keys(userJoinedQuests).map((key)=>(await questModel.findById(key)))

  const userCreatedQuests = await questModel.find({
    createdBy: new mongoose.Types.ObjectId(userId),
  });

  // there is one problem/issue the data isn't consistent, userjoined coonsist different field whie user created consist different field for that i have to use aggregation on user joined quests.
  const userQuests = [...userJoinedQuests, ...userCreatedQuests];

  if (!userQuests) {
    throw new ApiError(404, "Quest not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { Quests: userQuests },
        "Quests fecthed successfully",
      ),
    );
});

export {
  createQuest,
  getAllQuests,
  getQuestById,
  updateQuest,
  deleteQuest,
  closeQuest,
  getUserCreatedQuests,
  getUserQuests,
};
