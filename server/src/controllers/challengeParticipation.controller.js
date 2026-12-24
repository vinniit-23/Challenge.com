import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";
import asyncHandler from "../utils/asyncHandler.js";
import challengeParticipationModel from "../models/challengeParticipations.model.js"
import mongoose from "mongoose";
import { StatusEnum, InvitationEnum } from "../utils/constants.js";

// const inviteUserToChallenge = asyncHandler(async (req, res) => {});
// const joinChallenge = asyncHandler(async (req, res) => {});

/**
 * Scenario:- Suppose there is a quest which have 3,4 challenges so for that quest there is quest participation document which have _id now as those challenges are part of quest so those challenges participation should have the same _id as quest participation has. which means the quest challenge should have _id:questParticipation.
 *
 * now this can be achive while checking is we are getting quest id from the frontend
 */
const createParticipation = asyncHandler(async (req, res) => {
  const {
    questId = null,
    status = StatusEnum.PENDING,
    invitedBy,
    invitationStatus = InvitationEnum.ACCEPTED,
    joinedAt,
  } = req.body;

  const { challengeId } = req.params;

  const participant = await participationModel.findOne({
    challengeId: challengeId,
    questId: questId,
    user: new mongoose.Types.ObjectId(req.user._id),
  });

  if (participant) {
    throw new ApiError(400, "User is already joined");
  }

  const participation = await participationModel.create({
    challengeId: challengeId,
    questId: questId,
    user: new mongoose.Types.ObjectId(req.user._id),
    status: status,
    invitedBy: invitedBy,
    invitationStatus: invitationStatus,
    joinedAt: joinedAt,
  });

  if (!participation) {
    throw new ApiError(400, "user is not able to join");
  }

  return res
    .status(201)
    .json(new ApiResponse(201, participation, "user joined successfully"));
});

// How can i get all the participation like i have onModel and modelId and i am using aggregation so for using lookup i need "from" which is stored in onModel so how i am going to get onModel?
// const getMyParticipations = asyncHandler(async (req, res) => {
//   const userParticipation = await participationModel.aggregate([
//     {
//       $match: {
//         user: new mongoose.Types.ObjectId(req.user?._id),
//       },
//     },
//     {
//       $lookup: {
//         from: "",
//       },
//     },
//   ]);

//   if (!userParticipation) {
//     throw new ApiError(404, "participations now found");
//   }

//   return res
//     .status(200)
//     .json(
//       new ApiResponse(
//         200,
//         userParticipation,
//         "User participation fetched successfully",
//       ),
//     );
// });

// i have to check for this controller, i am not sure about this
const getParticipationById = asyncHandler(async (req, res) => {
  const { participationId } = req.params;

  if (!participationId) {
    throw new ApiError(400, "Participation id required");
  }

  const participant = await participationModel
    .findById(participationId)
    .populate();

  if (!participant) {
    throw new ApiError(400, "Participant not found");
  }

  return res
    .staus(200)
    .json(
      new ApiResponse(200, participant, "participant fetched successfully"),
    );
});



// mostly this will be cancel the participation
/**
const failedParticipation = asyncHandler(async (req, res) => {
  const { modelId } = req.params;
  const { onModel } = req.body;

  if (!modelId || !onModel) {
    throw new ApiError(400, "modelId and onModel are requuired is missing");
  }

  const participant = await participationModel.findOne({
    onModel: onModel,
    modelId: modelId,
    user: new mongoose.Types.ObjectId(req.user._id),
  });

  if (!participant) {
    throw new ApiError(404, "participant not found");
  }
  /**
   *
   * Here i will be checking if all the milestone are completed or not?
   *
 *   if (!isAllMilestone) {
    throw new ApiError(404, "participant has not completed all the milestone or challenge in the challenge and quest respectfully");
  }


  const updateStatusToFailed = await participationModel.findOneAndUpdate(
    {
      onModel: onModel,
      modelId: modelId,
      user: new mongoose.Types.ObjectId(req.user._id),
    },
    {
      status: StatusEnum.FAILED,
    },
    {
      new: true,
    },
  );

  if (!updateStatusToFailed) {
    throw new ApiError(404, "participant not updated");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        204,
        updateStatusToFailed,
        "participation updated successfully",
      ),
    );
});
// same thing i am not sure about this controller as well
const completeParticipation = asyncHandler(async (req, res) => {
  const { modelId } = req.params;
  const { onModel } = req.body;

  if (!modelId || !onModel) {
    throw new ApiError(400, "modelId and onModel are requuired is missing");
  }

  const participant = await participationModel.findOne({
    onModel: onModel,
    modelId: modelId,
    user: new mongoose.Types.ObjectId(req.user._id),
  });

  if (!participant) {
    throw new ApiError(404, "participant not found");
  }
  /**
   *
   * Here i will be checking if all the milestone are completed or not?
   *
 *   if (!isAllMilestone) {
    throw new ApiError(404, "participant has not completed all the milestone or challenge in the challenge and quest respectfully");
  }


  const updateStatusToCompleted = await participationModel.findOneAndUpdate(
    {
      onModel: onModel,
      modelId: modelId,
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

  return res
    .status(200)
    .json(
      new ApiResponse(
        204,
        updateStatusToCompleted,
        "participation updated successfully",
      ),
    );
});
// this will give all the participation in the challenge and quest
const getParticipants = asyncHandler(async (req, res) => {});
// remove user from the challenge or quest
const removeParticipation = asyncHandler(async (req, res) => {});

//Drop the challenge/quest


// update status of the participation,
/**
 * When User will complete anyone mileStone then its status will be changed to the progress

const progressUpdationPartcipation = asyncHandler(async (req, res) => {
  const { modelId } = req.params;
  const { onModel } = req.body;

  if (!modelId || !onModel) {
    throw new ApiError(400, "modelId and onModel are requuired is missing");
  }

  const participant = await participationModel.findOne({
    onModel: onModel,
    modelId: modelId,
    user: new mongoose.Types.ObjectId(req.user._id),
  });

  if (!participant) {
    throw new ApiError(404, "participant not found");
  }

  // Here I have to check whether user have completed any one milestone or not

  const updateStatusToProgress = await participationModel.findOneAndUpdate(
    {
      onModel: onModel,
      modelId: modelId,
      user: new mongoose.Types.ObjectId(req.user._id),
    },
    {
      status: StatusEnum.PROGRESS,
    },
    {
      new: true,
    },
  );

  if (!updateStatusToProgress) {
    throw new ApiError(404, "participant not updated");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        204,
        updateStatusToProgress,
        "participation updated successfully",
      ),
    );
});

*/

const dropParticipantion = asyncHandler(async (req, res) => {
  const { challengeId } = req.params;

  if (!challengeId) {
    throw new ApiError(400, "challengeId is missing");
  }

  const participant = await participationModel.findOne({
    challengeId: challengeId,
    user: new mongoose.Types.ObjectId(req.user._id),
  });

  if (!participant) {
    throw new ApiError(404, "participant not found");
  }

  const droppedparticipantion = await participationModel.findOneAndUpdate(
    {
      challengeId: challengeId,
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
  createParticipation,
  getParticipationById,
  failedParticipation,
  getParticipants,
  dropParticipantion,
  progressUpdationPartcipation,
  getUserJoinedChallenges,
  getUserCompletedChallenges
};
