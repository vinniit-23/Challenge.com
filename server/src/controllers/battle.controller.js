import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";
import asyncHandler from "../utils/asyncHandler.js";

const createBattle = asyncHandler(async (req, res) => {});
const updateBattle = asyncHandler(async (req, res) => {});
// get public batteles
const getBattles = asyncHandler(async (req, res) => { });
// get battleById
const getBattleById = asyncHandler(async (req, res) => {});
const deleteBattle = asyncHandler(async (req, res) => {});
// get battle which is created by user
const getCreatedBattle = asyncHandler(async (req, res) => {});
// get battle where user is joined or invited
const getUserJoinedBattle = asyncHandler(async (req, res) => {});
// All those battle which is created by user or user was present
const getUserBattle = asyncHandler(async (req, res) => {});
// All completed battles
const completebattle = asyncHandler(async (req, res) => {});
// All battles where user won
const getUserWonbattles = asyncHandler(async (req, res) => { });
// i am not sure about this controller, i will see this later
const startBattle = asyncHandler(async (req, res) => { });



export {
  createBattle,
  updateBattle,
  getBattles,
  getCreatedBattle,
  getUserBattle,
  getUserJoinedBattle,
  getUserWonbattles,
  deleteBattle,
  completebattle,
  getBattleById,
  startBattle,
};
