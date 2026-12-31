import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";
import asyncHandler from "../utils/asyncHandler.js";
import challengeParticipationModel from "../models/challengeParticipations.model.js";
import challengeModel from "../models/challenges.model.js";
import milestoneModel from "../models/milestones.model.js";
import milestoneProgressionsModel from "../models/milestoneProgression.model.js";
import mongoose from "mongoose";
import { StatusEnum, InvitationEnum } from "../utils/constants.js";

const createChallengeParticipation = async (req, res) => {
  const session = await mongoose.startSession();

  const { challengeId } = req.params;
  const userId = req.user?._id;

  try {
    /**
     * Logic:-
     * get session instance and challengeId and userId
     * Check challengeId is right or not
     * get check challenge present in database or not
     * check if ChallengeParticipation already exists or not
     * get all the milestones of the challenge and check if challenge milestone are empty or not
     * if challenges are empty through error "milestone not found"
     * start transaction
     * create ChallengeParticipation
     * create milestoneProgressionDocumentToInsert{
     * using milestones array putt all the data required in milestone Progression document creation and in participation field add challengeParticipation._id
     * }
     * using milestoneProgressionDocumentToInsert create milestone progression document
     * return challengeParticipation and milestoneParticipation
     */

    if (mongoose.isValidObjectId(challengeId)) {
      throw new ApiError(401, "challengeid is wrong");
    }

    const challenge = await challengeModel.findById(
      new mongoose.Types.ObjectId(challengeId),
    );
    if (!challenge) {
      throw new ApiError(404, "challenge not found");
    }

    const challengeParticipation = await challengeParticipationModel.findOne({
      challengeId: challenge?._id,
      user: new mongoose.Types.ObjectId(userId),
    });
    if (challengeParticipation) {
      throw new ApiError(403, "user is already participant of the challenge");
    }

    const milestones = await milestoneModel.find({
      challengeId: challenge?._id,
    });

    if (milestones.length === 0) {
      throw new ApiError(404, "milestones not found");
    }

    const result = await session.withTransaction(async () => {
      const [challengeParticipation] = await challengeParticipationModel.create(
        [
          {
            challengeId: challenge?._id,
            user: userId,
            status: StatusEnum.PENDING,
            joinedAt: new Date(),
          },
        ],
        { session },
      );

      const milestoneProgressionDocumentToInsert = milestones.map(
        (milestone) => {
          return {
            participationId: challengeParticipation?._id,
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

      return {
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

// i have to check for this controller, i am not sure about this
const getParticipationById = asyncHandler(async (req, res) => {
  const { participationId } = req.params;

  if (!participationId) {
    throw new ApiError(400, "Participation id required");
  }

  const participant = await challengeParticipationModel
    .findById(participationId)
    .populate("user");

  if (!participant) {
    throw new ApiError(400, "Participant not found");
  }

  return res
    .staus(200)
    .json(
      new ApiResponse(200, participant, "participant fetched successfully"),
    );
});

const dropParticipantion = asyncHandler(async (req, res) => {
  const { challengeId } = req.params;

  if (!challengeId) {
    throw new ApiError(400, "challengeId is missing");
  }

  const challengeParticipant = await challengeParticipationModel.findOne({
    challengeId: challengeId,
    user: new mongoose.Types.ObjectId(req?.user?._id),
  });

  if (!challengeParticipant) {
    throw new ApiError(404, "participant not found");
  }

  const droppedparticipantion =
    await challengeParticiationModel.findOneAndUpdate(
      {
        challengeId: challengeId,
        user: new mongoose.Types.ObjectId(req.user._id),
        status: { $in: [StatusEnum.PENDING, StatusEnum.PROGRESS] },
      },
      {
        status: StatusEnum.DROPPED,
      },
      {
        new: true,
      },
    );

  if (!droppedparticipantion) {
    throw new ApiError(404, "participant not updated");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        204,
        droppedparticipantion,
        "participation dropped successfully",
      ),
    );
});

const getUserJoinedChallenges = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    throw new ApiError(401, "Unauthourised error");
  }

  const userJoinedChallenges = await challengeParticipationModel.find({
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

  const userCompletedChallenges = await challengeParticipationModel.find({
    user: new mongoose.Types.ObjectId(userId),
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

export {
  createChallengeParticipation,
  getParticipationById,
  dropParticipantion,
  getUserJoinedChallenges,
  getUserCompletedChallenges,
};
