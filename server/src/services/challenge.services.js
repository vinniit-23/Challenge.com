import milestoneProgressionsModel from "../models/milestoneProgression.model.js";
import { MileStoneStatusEnum } from "../utils/constants.js";
import participationModel from "../models/participations.model.js";
import challengeModel from "../models/challenges.model.js";

const checkChallengeCompletion = async (
  challengeId,
  participationId,
  questId = null,
) => {
  const incompleteMilestones = await milestoneProgressionsModel.countDocuments({
    challengeId: challengeId,
    participationId: participationId,
    status: { $ne: MileStoneStatusEnum.COMPLETED },
  });

  if (incompleteMilestones > 0) {
    return {
      completed: false,
    };
  }

  const challenge = await challengeModel.findById(challengeId);

  if (challenge.deadline > Date.now()) {
    const updateStatusToCompleted = await participationModel.findOneAndUpdate(
      {
        challengeId: challengeId,
        questId: questId,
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

    return {
      completed: true,
      participationCompleted: updateStatusToCompleted,
      participationId: updateStatusToCompleted._id,
    };
  }
    
      return {
        completed: false,
        reason: "dealine is exceded",
      };
};

export { checkChallengeCompletion };
