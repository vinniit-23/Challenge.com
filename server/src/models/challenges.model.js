import mongoose, { Schema } from "mongoose";
import {
  TypeEnum,
  availableType,
  Challenge_QuestStatusEnum,
  availableChallenge_QuestSTatusEnum,
} from "../utils/constants.js";

const challengeScehma = new Schema(
  {
    title: {
      type: String,
      trim: true,
      required: true,
    },
    description: {
      type: String,
      trim: true,
      required: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },
    entryDate: {
      type: Date,
      required: true,
    },
    deadline: {
      type: Date,
      required: true,
      validate: {
        validator: function (value) {
          // 'this' refers to the document being saved
          //value === deadline
          return value.getTime() !== this.entryDate.getTime();
        },
        message: "Deadline cannot be the same as the entry date.",
      },
    },
    type: {
      type: String,
      enum: availableType,
      default: TypeEnum.PERSONAL,
      trim: true,
    },
    status: {
      type: String,
      enum: availableChallenge_QuestSTatusEnum,
      default: Challenge_QuestStatusEnum.DRAFT,
      trim: true,
    },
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
