import mongoose from "mongoose";
import challengeModel from "../models/challenges.model.js";
import questModel from "../models/quests.model.js";
import challengeParticipationModel from "../models/challengeParticipation.model.js";
import questParticipationModel from "../models/questParticipation.model.js";
import { StatusEnum, Challenge_QuestStatusEnum } from "../utils/constants.js";

/**
 * Logic
 * When deadline hits
 * i have change status of challenge and quest
 * i have to get all document whose dealine is passed or occured and whose status is open
 * i have to change those documents status to closed
 * find{
 * deadline : deadline passed and deadline occured
 * status: open
 * }
 * update {
 * status : closed
 * }
 *
 * i have to change status of challengeParticipation and questParticipation
 * i have to find all the document whose status is either pending and progress and the document challenge/quest deadline is passed or occured find
 * find{
 * challenge/quest deadline: either passed or occured
 * status:pending
 * }
 * update{
 * status:failed
 * }
 *
 * i have a quest suppose my deadline is hitted and in backend i updated challenge and quest status to the closed and challengePariticipation and questParticipation status to failed if challenge and quest is not completed before deadline but how i am gonna tell the frontend about this updated status and deadline occured thing. How my frontend gonna know that the deadline has occured so update the ui? i can do one thing like when deadline passes i tell the frontend that deadline is passed but thing without any frontend request how i am gonna tell frontend about the deadline occured?
 */

const challengeDeadlineCheckAndStatusUpdation = async () => {
  const session = await mongoose.startSession();
  const now = new Date();
  try {
    await session.withTransaction(async () => {
      //deadline happened challenges
      const challenges = await challengeModel
        .distinct("_id", {
          deadline: { $lte: now },
          status: Challenge_QuestStatusEnum.OPEN,
        })
        .session(session);

      if (!challenges.length) return;

      await challengeModel.updateMany(
        {
          _id: { $in: challenges },
          status: Challenge_QuestStatusEnum.OPEN,
        },
        {
          $set: { status: Challenge_QuestStatusEnum.CLOSED },
        },
        { session },
      );

      const affectedChallengeParticipation = await challengeParticipationModel
        .find(
          {
            challengeId: { $in: challenges },
            status: { $in: [StatusEnum.PENDING, StatusEnum.PROGRESS] },
          },
          {
            user: 1,
            challengeId: 1,
            _id: 1,
          },
        )
        .session(session);

      await challengeParticipationModel.updateMany(
        {
          challengeId: { $in: challenges },
          status: { $in: [StatusEnum.PENDING, StatusEnum.PROGRESS] },
        },
        {
          $set: { status: StatusEnum.FAILED },
        },
        {
          session,
        },
      );
    });
  } catch (error) {
    console.log(
      "Error occured while running the challengeDeadlineCheckAndStatusUpdation",
      error.message,
    );
    throw error;
  } finally {
    await session.endSession();
  }
};
const questDeadlineCheckAndStatusUpdation = async () => {
  const session = await mongoose.startSession();
  const now = new Date();
  try {
    await session.withTransaction(async () => {
      const quests = await questModel
        .distinct("_id", {
          endingDate: { $lte: now },
          status: Challenge_QuestStatusEnum.OPEN,
        })
        .session(session);

      if (!quests.length) return;

      await questModel.updateMany(
        {
          _id: { $in: quests },
          status: Challenge_QuestStatusEnum.OPEN,
        },
        {
          $set: { status: Challenge_QuestStatusEnum.CLOSED },
        },
        {
          session,
        },
      );

      const affectedChallengeParticipation = await questParticipationModel
        .find(
          {
            questId: { $in: challenges },
            status: { $in: [StatusEnum.PENDING, StatusEnum.PROGRESS] },
          },
          {
            user: 1,
            questId: 1,
            _id: 1,
          },
        )
        .session(session);

      await questParticipationModel.updateMany(
        {
          questId: { $in: quests },
          status: { $in: [StatusEnum.PENDING, StatusEnum.PROGRESS] },
        },
        {
          $set: { status: StatusEnum.FAILED },
        },
        { session },
      );
    });
  } catch (error) {
    console.log(
      "Error occured while running the challengeDeadlineCheckAndStatusUpdation",
      error.message,
    );
    throw error;
  } finally {
    await session.endSession();
  }
};

export {
  challengeDeadlineCheckAndStatusUpdation,
  questDeadlineCheckAndStatusUpdation,
};
