import mongoose, { Schema } from "mongoose";

const milestoneSchema = new Schema(
  {
    title: {
      type: String,
      trim: true,
      required: true,
    },
    titleKey: {
      type: String,
      required: true,
      select: false,
    },
    description: {
      type: String,
      trim: true,
    },
    challengeId: {
      type: Schema.Types.ObjectId,
      ref: "challenges",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

milestoneSchema.pre("validate", function () {
  if (this.title) {
    this.titleKey = this.title.trim().replace(/\s+/g, " ").toLowerCase();
  }
});

milestoneSchema.index({ challengeId: 1, titleKey: 1 }, { unique: true });

const milestoneModel = mongoose.model("milestones", milestoneSchema);

export default milestoneModel;
