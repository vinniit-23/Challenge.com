import mongoose, { Schema } from "mongoose";
import {
  StreakTypeEnum,
  availableStreakType,
  availableModelType,
} from "../utils/constants.js";

const userstreakSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },

    streakType: {
      type: String,
      enum: availableStreakType,
      default: StreakTypeEnum.GLOBAL,
    },

    onModel: {
      type: String,
      enum: availableModelType,
      trim: true,
    },

    scopeId: {
      type: Schema.Types.ObjectId,
      refPath: "onModel",
      default: null,
    },

    currentStreak: {
      type: Number,
    },

    longestStreak: {
      type: Number,
    },

    lastCompletedDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

const userstreakModel = mongoose.model("userstreaks", userstreakSchema);

export default userstreakModel;
