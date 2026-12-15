import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";
import asyncHandler from "../utils/asyncHandler.js";
import participationModel from "../models/participations.model.js";
import { MileStoneStatusEnum, ModelEnum } from "../utils/constants.js";
import milestoneProgressionsModel from "../models/milestoneProgression.model.js";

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

export { updateMilestone };
