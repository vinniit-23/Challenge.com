import ApiError from "../utils/api-error.js";
import jwt from "jsonwebtoken";
import userModel from "../models/users.model.js";

const verifyJWT = async (req, res, next) => {
  const token =
    req.cookies.accessToken ||
    req.header("Authorization").replace("Bearer ", "");

  if (!token) {
    throw new ApiError(401, "Unauthorised error, missing access token");
  }

  try {
    const decode = jwt.verify(token, process.env.ACCESSTOKEN_SECRET);
    const user = await userModel.findById(decode?._id);

    if (!user) {
      throw new ApiError(401, "UnAuthorised user, Invalid access token");
    }
    req.user = user;

    return next();
  } catch (err) {
    throw new ApiError(401, "UnAuthorised user, Invalid access token");
  }
};

export { verifyJWT };
