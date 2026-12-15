import mongoose, { Schema } from "mongoose";
import { availableStatus, StatusEnum } from "../utils/constants";

const battleSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },
  },
  { timestamps: true },
);

const battleModel = mongoose.model("battles", battleSchema);

export default battleModel;
