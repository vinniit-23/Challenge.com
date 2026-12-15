import mongoose, { Schema } from "mongoose";
import {
  MileStoneStatusEnum,
  ModelEnum,
  availableMileStoneStatus,
} from "../utils/constants.js";

const milestoneProgressionSchema = new Schema(
  {
    participationId: {
      type: Schema.Types.ObjectId,
      ref: "participations",
      required: true,
    },
    milestoneId: {
      type: Schema.Types.ObjectId,
      ref: "milestones",
      required: true,
    },
    challengeId: {
      type: Schema.Types.ObjectId,
      ref: ModelEnum.CHALLENGE,
      required: true,
    },
    status: {
      type: String,
      enum: availableMileStoneStatus,
      default: MileStoneStatusEnum.PENDING,
      trim: true,
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

milestoneProgressionSchema.index(
  { participationId: 1, milestoneId: 1 },
  { unique: true },
);

const milestoneProgressionsModel = mongoose.model(
  "milestoneprogressions",
  milestoneProgressionSchema,
);

export default milestoneProgressionsModel;
