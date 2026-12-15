import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";
import asyncHandler from "../utils/asyncHandler.js";

const createProof = asyncHandler(async (req, res) => {});
// get proof for challenge by id
const getProof = asyncHandler(async (req, res) => {});
const updateProof = asyncHandler(async (req, res) => {});
const deleteProof = asyncHandler(async (req, res) => {});
const approveProof = asyncHandler(async (req, res) => {});
const rejectProof = asyncHandler(async (req, res) => {});

export {
  createProof,
  getProof,
  updateProof,
  deleteProof,
  approveProof,
  rejectProof,
};
