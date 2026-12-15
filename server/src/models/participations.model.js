import mongoose, { Schema } from "mongoose";
import {
  StatusEnum,
  availableStatus,
  availableModelType,
  InvitationEnum,
  availableInvitationType,
  ModelEnum,
} from "../utils/constants.js";

const participationSchema = new Schema(
  {
    // stores refrence of challenge and quests
    challengeId: {
      type: Schema.Types.ObjectId,
      refPath: ModelEnum.CHALLENGE,
      required: true,
    },

    questId: {
      type: Schema.Types.ObjectId,
      refPath: ModelEnum.QUESTS,
      default: null,
    },

    // this status will be used for the challenge and quest to check whether the user has completed the challenge or not, and if he has completed then it will be marked as completed and if he has not completed then it will be marked as pending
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

    // Invited by will be storing the challenge creator object id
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
  {
    timestamps: true,
  },
);

const participationModel = mongoose.model(
  "participations",
  participationSchema,
);

export default participationModel;
