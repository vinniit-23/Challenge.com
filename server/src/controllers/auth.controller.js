import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";
import asyncHandler from "../utils/asyncHandler.js";
import userModel from "../models/users.model.js";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { forgetPasswordMailgenContent, sendEmail } from "../utils/mail.js";

const getRefreshAndAccessToken = async (userID) => {
  try {
    const user = await userModel.findById(userID);
    const accessToken = user.generateAcsessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (err) {
    throw new ApiError(
      500,
      "Something went wrong during refresh and accessToken generation",
      [],
    );
  }
};

const registerUser = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;

  const userExists = await userModel.findOne({
    $or: [{ username }, { email }],
  });

  if (userExists) {
    throw new ApiError(409, "user Already exists", []);
  }

  const user = await userModel.create({
    username: username,
    email: email,
    password: password,
  });
  const { accessToken, refreshToken } = await getRefreshAndAccessToken(
    user._id,
  );

  const createdUser = await userModel
    .findById(user._id)
    .select("-password -refreshToken ");

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(201)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        201,
        {
          user: createdUser,
          accessToken: accessToken,
          refreshToken: refreshToken,
        },
        "User registered successfully",
      ),
    );
});

const loginUser = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;
  console.log("💀 username ", username);
  console.log("💀 email ", email);
  console.log("💀 password ", password);
  const user = await userModel.findOne({
    $or: [{ username }, { email }],
  });
  if (!user) {
    throw new ApiError(401, "UnAuthorised error");
  }

  const checkPassword = await user.checkPassword(password);

  if (!checkPassword) {
    throw new ApiError(401, "Invalid credentials");
  }

  const { accessToken, refreshToken } = await getRefreshAndAccessToken(
    user._id,
  );

  const loggedUser = await userModel
    .findById(user._id)
    .select("-password -refreshToken ");

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        {
          user: loggedUser,
          accessToken: accessToken,
          refreshToken: refreshToken,
        },
        "User logged in successfully",
      ),
    );
});

const logoutUser = asyncHandler(async (req, res) => {
  await userModel.findByIdAndUpdate(
    req.user?._id,
    {
      $set: { refreshToken: "" },
    },
    { new: true },
  );

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logout successfully"));
});

const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken =
    req.cookies.refreshToken || req.body.refreshToken;

  console.log("Incoming Refresh token", incomingRefreshToken);

  if (!incomingRefreshToken) {
    throw new ApiError(401, "Unauthorised user");
  }

  try {
    const decode = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESHTOKEN_SECRET,
    );
    console.log("decode variable inside try block ", decode);

    const user = await userModel.findById(decode?._id);

    console.log("User from refresh token ", user);

    if (!user) {
      throw new ApiError(401, "User not found invalid refresh token.");
    }

    const { accessToken, refreshToken } = getRefreshAndAccessToken(user._id);

    const options = {
      httpOnly: true,
      secure: true,
    };

    return res
      .status(200)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", refreshToken, options)
      .json(
        new ApiResponse(
          200,
          {
            user: user,
            accessToken: accessToken,
            refreshToken: refreshToken,
          },
          "Refresh and access token updated",
        ),
      );
  } catch (err) {
    throw new ApiError(401, "Invalid refresh token");
  }
});

const forgetPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) {
    throw new ApiError(400, "Email is required");
  }
  const user = await userModel.findOne({ email: email });
  if (!user) {
    throw new ApiError(400, "User not found");
  }

  const { unhashedToken, hashedToken, tokenExpiry } =
    user.generateTemporaryToken();

  user.forgetPasswordToken = hashedToken;
  user.forgetPasswordExpiry = tokenExpiry;
  await user.save({ validateBeforeSave: false });

  await sendEmail({
    email: user.email,
    subject: "Password reset mail",
    mailgenContent: forgetPasswordMailgenContent(
      user?.username,
      `${process.env.RESET_PASSWORD_URL}/${unhashedToken}`,
    ),
  });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        {},
        "Reset password email is sended to email please verify your email",
      ),
    );
});

const resetPassword = asyncHandler(async (req, res) => {
  const { resetToken } = req.params;
  const { newPassword, confirmPassword } = req.body;

  if (!resetToken) {
    throw new ApiError(
      400,
      "Can't process reset password request because reset password token is missing",
    );
  }

  if (!newPassword || !confirmPassword) {
    throw new ApiError(
      400,
      "both new password and confirm password is required",
    );
  }

  if (newPassword !== confirmPassword) {
    throw new ApiError(400, "new password and confirm pasword must be same");
  }

  const hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  const user = await userModel.findOne({
    forgetPasswordToken: hashedToken,
    forgetPasswordExpiry: { $gt: Date.now() },
  });

  if (!user) {
    throw new ApiError(
      400,
      "Can't process reset password request because reset password token is invalid",
    );
  }

  user.password = newPassword;
  user.forgetPasswordToken = undefined;
  user.forgetPasswordExpiry = undefined;
  user.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password is resetted successfully"));
});

const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    throw new ApiError(400, "Old password and new password are required");
  }

  const user = await userModel.findById(req.user?._id);
  if (!user) {
    throw new ApiError(401, "UnAuthorised user");
  }

  const isOldPasswordvalid = user.checkPassword(oldPassword);

  if (!isOldPasswordvalid) {
    throw new ApiError(400, "Old password is wrong");
  }

  user.password = newPassword;
  user.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password changed successfully"));
});

export {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  forgetPassword,
  resetPassword,
  changePassword,
};
