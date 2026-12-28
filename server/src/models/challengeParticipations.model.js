import mongoose, { Schema } from "mongoose";
import { StatusEnum, availableStatus } from "../utils/constants.js";

const challengeParticipationSchema = new Schema(
  {
    challengeId: {
      type: Schema.Types.ObjectId,
      ref: "challenges",
      required: true,
    },

    /**
     *  this status will be used for the challenge and quest to check whether the user has completed the challenge or not, and if he has completed then it will be marked as completed and if he has not completed then it will be marked as pending
     */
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

    totalMilestones: { type: Number, default: 0 },
    
    completedMilestones: { type: Number, default: 0 },

    joinedAt: { type: Date },

    completedAt: { type: Date },

    /**
     * I don't need questId as i can derive or get all the challenge from the challenges database via quest Id and can create challenge participation

      questId: {
      type: Schema.Types.ObjectId,
      refPath: ModelEnum.QUESTS,
      default: null,
      },
     */
  },
  {
    timestamps: true,
  },
);

challengeParticipationSchema.index(
  { challengeId: 1, user: 1 },
  { unique: true },
);

const challengeParticipationModel = mongoose.model(
  "challengeParticipations",
  challengeParticipationSchema,
);

export default challengeParticipationModel;
