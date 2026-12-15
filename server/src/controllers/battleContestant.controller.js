import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";
import asyncHandler from "../utils/asyncHandler.js";


const createBattleContestant = asyncHandler(async (req, res) => { });
const acceptInvitation = asyncHandler(async (req, res) => {});
const rejectInvitation = asyncHandler(async (req, res) => { });
const cancelParticipation = asyncHandler(async (req, res) => {});
const completeParticipation = asyncHandler(async (req, res) => {});
const getContestant = asyncHandler(async (req, res) => { });
const getContestantById = asyncHandler(async (req, res) => {});


export {
  createBattleContestant,
  acceptInvitation,
  rejectInvitation,
  cancelParticipation,
  completeParticipation,
  getContestant,
  getContestantById,
};