import mongoose, { Schema } from "mongoose";
import {
  TypeEnum,
  availableType,
  Challenge_QuestStatusEnum,
  availableChallenge_QuestSTatusEnum,
} from "../utils/constants.js";

const questSchmea = new Schema(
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
    endingDate: {
      type: Date,
      required: true,
      validate: {
        validator: function (value) {
          //value === endingDate
          return value.getTime() !== this.entryDate.getTime();
        },
        message: "Ending Date can't be same as entry date",
      },
    },
    type: {
      type: String,
      enum: availableType,
      default: TypeEnum.PUBLIC,
      trim: true,
    },
    status: {
      type: String,
      enum: availableChallenge_QuestSTatusEnum,
      default: Challenge_QuestStatusEnum.DRAFT,
      trim: true,
    },

    /**
     *    // this will determine whether streak of this challenge should count on global streak or not
    // notCountOnGlobalStreak: {
    //   type: Boolean,
    //   default: false,
    // },
    // this will be specified that should we create challenge specific streak or not.
    // for understanding more it clearly, lets take an example suppose i have a challenge which will last for 3 days for that 3 days do i need to maintain streak like for 3 days what streak will bring any value, same applies for other also for 2 days challenge and importantly 1 days challenge
     
    // trackQuestSpecificStreak: {
    //   type: Boolean,
    //   default: false,
    // },
     */
  },
  {
    timestamps: true,
  },
);

const questModel = mongoose.model("quests", questSchmea);

export default questModel;
