import mongoose, { Schema } from "mongoose";
import { StatusEnum, availableStatus } from "../utils/constants.js";

const questParticipationSchema = new Schema(
  {
    questId: {
      type: Schema.Types.ObjectId,
      ref: "quests",
      default: null,
    },

    /**
     *
    this status will be used for the challenge and quest to check whether the user has completed the challenge or not, and if he has completed then it will be marked as completed and if he has not completed then it will be marked as pending */

    status: {
      type: String,
      enum: availableStatus,
      default: StatusEnum.PENDING,
      trim: true,
    },

    user: {
      type: Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },

    totalChallenges: { type: Number, default: 0 },

    completedChallenges: { type: Number, default: 0 },

    joinedAt: { type: Date },

    completedAt: { type: Date },
  },
  {
    timestamps: true,
  },
);

questParticipationSchema.index({ questId: 1, user: 1 }, { unique: true });

const questParticipationModel = mongoose.model(
  "questparticipations",
  questParticipationSchema,
);

export default questParticipationModel;
