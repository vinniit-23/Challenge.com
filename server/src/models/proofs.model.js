import mongoose, { Schema } from "mongoose";
import {
  ProofStatusEnum,
  availableProofStatusType,
} from "../utils/constants.js";

const proofSchema = new Schema(
  {
    participationId: {
      type: Schema.Types.ObjectId,
      ref: "participations",
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: availableProofStatusType,
      default: ProofStatusEnum.PENDING,
    },
    proofLink: {
      url: {
        type: String,
      },
      trim: true,
    },
    content: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

const proofModel = mongoose.model("proofs", proofSchema);

export default proofModel;
