import mongoose, { Schema } from "mongoose";
import { availableStatus, StatusEnum } from "../utils/constants.js";
const battleContestantSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },

    battle: {
      type: Schema.Types.ObjectId,
      ref: "battles",
      required: true,
    },

    status: {
      type: String,
      enum: availableStatus,
      default: StatusEnum.PENDING,
    },

    // Invited by will be storing the battle creator object id
    invitedBy: {
      type: Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },

    // this feature is for when somebody will challenge me then, and if i am participating in challenge then it is defaulted by accepted
    invitationStatus: {
      type: String,
      enum: availableInvitationType,
      default: InvitationEnum.ACCEPTED,
      trim: true,
    },

    joinedAt: { type: Date },

    completedAt: { type: Date },
  },
  { timestamps: true },
);

const battleContestantModel = mongoose.model(
  "battlecontestants",
  battleContestantSchema,
);

export default battleContestantModel;
