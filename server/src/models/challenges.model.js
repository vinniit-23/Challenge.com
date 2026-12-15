import mongoose, { Schema } from "mongoose";
import { TypeEnum, availableType } from "../utils/constants.js";

const challengeScehma = new Schema(
  {
    title: {
      type: String,
      trim: true,
      required: true,
    },
    goal: {
      type: String,
      trim: true,
      required: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },

    // i want to implement a logic where entryDate and deadline should not be same
    entryDate: {
      type: Date,
      required: true,
    },
    deadline: {
      type: Date,
      required: true,
    },
    type: {
      type: String,
      enum: availableType,
      default: TypeEnum.PERSONAL,
      trim: true,
    },
    isEnded: {
      type: Boolean,
      default: false,
    },
    // totalDays: {
    //   type: Number,
    // },

    quest: {
      type: Schema.Types.ObjectId,
      ref: "quests",
      default: null,
    },
  },
  { timestamps: true },
);

const challengeModel = mongoose.model("challenges", challengeScehma);

export default challengeModel;
