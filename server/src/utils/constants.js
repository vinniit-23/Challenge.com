/**
 * participation status/ user challenge status (depended on user):-*
- user joined the challenge which isn't started yet:- not started
- user joined challenge is live/running:- progress
- user completes the challenge:- completed
- user isn't able to complted the challenge:- failed
- user joined but left the challenge in mid part:- dropped
 */
const StatusEnum = {
  COMPLETED: "completed",
  PENDING: "pending",
  PROGRESS: "progress",
  DROPPED: "dropped",
  FAILED:"failed "
};
const availableStatus = Object.values(StatusEnum);

const MileStoneStatusEnum = {
  COMPLETED: "completed",
  PENDING: "pending",
  PROGRESS: "progress",
  MISSED: "missed",
};
const availableMileStoneStatus = Object.values(MileStoneStatusEnum);

const TypeEnum = {
  PRIVATE: "private",
  PUBLIC: "public",
  PERSONAL: "personal",
  INVITED: "invited",
};

const availableType = Object.values(TypeEnum);

const StreakTypeEnum = {
  GLOBAL: "global",
  CHALLENGESPECIFIC: "challengeSpecific",
  // CATEGORYEXTENSIBLE: "categoryExtensible",
};

const availableStreakType = Object.values(StreakTypeEnum);

const ModelEnum = {
  QUESTS: "quests",
  CHALLENGE: "challenges",
};

const availableModelType = Object.values(ModelEnum);

const InvitationEnum = {
  PENDING: "pending",
  ACCEPTED: "accepted",
  REJECTED: "rejected",
};

const availableInvitationType = Object.values(InvitationEnum);

const ProofStatusEnum = {
  PENDING: "pending",
  ACCEPTED: "accepted",
  REJECTED: "rejected",
};

const availableProofStatusType = Object.values(ProofStatusEnum);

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
