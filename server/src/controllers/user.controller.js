 import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";
import asyncHandler from "../utils/asyncHandler.js";

const getProfile = asyncHandler(async (req, res) => {});
// can change any things
const updateProfile = asyncHandler(async (req, res) => {});
const deleteAccount = asyncHandler(async (req, res) => {});
// changes,updates only avatar
const updateUserAvatar = asyncHandler(async (req, res) => {});
const getUserByUsername = asyncHandler(async (req, res) => { });



export {
  getProfile,
  updateProfile,
  deleteAccount,
  updateUserAvatar,
  getUserByUsername,
};
