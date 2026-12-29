/**
 * participation status/ user challenge status (depended on user):-*
- user joined the challenge which isn't started yet:- not started
- user joined challenge is live/running:- progress
- user completes the challenge:- completed
- user isn't able to complted the challenge:- failed
- user joined but left the challenge in mid part:- dropped
 */

const Challenge_QuestStatusEnum = {
  DRAFT: "draft",
  OPEN: "open",
  CLOSED: "closed",
};
const availableChallenge_QuestSTatusEnum = Object.values(
  Challenge_QuestStatusEnum,
);

// tells status of the challenge and quest as per user perspective
const StatusEnum = {
  COMPLETED: "completed",
  PENDING: "pending",
  PROGRESS: "progress",
  DROPPED: "dropped",
  FAILED: "failed",
};
const availableStatus = Object.values(StatusEnum);

// tells about milestone status for user
const MileStoneStatusEnum = {
  COMPLETED: "completed",
  PENDING: "pending",
  // PROGRESS: "progress",
  // MISSED: "missed",
};
const availableMileStoneStatus = Object.values(MileStoneStatusEnum);

// tells about the type of the challenge and quest
const TypeEnum = {
  PRIVATE: "private", // consists personal, invited
  PUBLIC: "public", // consists public
};
const availableType = Object.values(TypeEnum);

// tells about the invitation status
const InvitationEnum = {
  PENDING: "pending",
  ACCEPTED: "accepted",
  REJECTED: "rejected",
};
const availableInvitationType = Object.values(InvitationEnum);

// const StreakTypeEnum = {
//   GLOBAL: "global",
//   CHALLENGESPECIFIC: "challengeSpecific",
//   // CATEGORYEXTENSIBLE: "categoryExtensible",
// };
// const availableStreakType = Object.values(StreakTypeEnum);

// const ModelEnum = {
//   QUESTS: "quests",
//   CHALLENGE: "challenges",
// };
// const availableModelType = Object.values(ModelEnum);

// const ProofStatusEnum = {
//   PENDING: "pending",
//   ACCEPTED: "accepted",
//   REJECTED: "rejected",
// };
// const availableProofStatusType = Object.values(ProofStatusEnum);

// const QuestTypeEnum = {
//   PRIVATE: "private",
//   PUBLIC: "public",
//   PERSONAL: "personal",
//   INVITED: "invited",
// };

// const availableQuestType = Object.values(QuestTypeEnum);

// const QuestStatusEnum = {
//   COMPLETED: "completed",
//   COMMINGSOON: "comming_soon ",
//   PROGRESS: "progress",
// };
// const availableQuestStatus = Object.values(QuestStatusEnum);

export {
  Challenge_QuestStatusEnum,
  availableChallenge_QuestSTatusEnum,
  StatusEnum,
  TypeEnum,
  availableStatus,
  availableType,
  MileStoneStatusEnum,
  availableMileStoneStatus,
  StreakTypeEnum,
  availableStreakType,
  ModelEnum,
  availableModelType,
  InvitationEnum,
  availableInvitationType,
  ProofStatusEnum,
  availableProofStatusType,
};
