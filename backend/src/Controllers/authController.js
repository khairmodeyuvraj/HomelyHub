import { User } from "../Models/userModel.js";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import imagekit from "../utils/ImagekitIO.js";
import { sendMail, forgotPasswordMailGenContent } from "../utils/mail.js";
import {
  signinToken,
  createSendToken,
  defaultAvatarUrl,
  filterObj,
} from "../utils/token.js";

// signup : create the account
const signup = async (req, res) => {
  try {
    const newUser = await User.create({
      name: req.body.name,
      email: req.body.email,
      phoneNumber: req.body.phoneNumber,
      password: req.body.password,
      passwordConfirm: req.body.passwordConfirm,
      avatar: { url: req.body.avatar || defaultAvatarUrl(req.body.name) },
    });
    createSendToken(newUser, 201, res);
  } catch (err) {
    if (err.code === 11000) {
      const duplicateField = Object.keys(err.keyPattern || {})[0] || "field";
      return res.status(400).json({
        message: `That ${duplicateField} is already registered. Please use another value.`,
      });
    }
    res.status(400).json({ message: err.message });
  }
};

// login : check if the user exists and send the token
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1) Check if email and password exist
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Please provide email and password!" });
    }
    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await user.correctPassword(password, user.password))) {
      return res.status(401).json({ message: "Incorrect email or password" });
    }

    createSendToken(user, 200, res);
  } catch (err) {
    res.status(401).json({ status: "fail", message: err.message });
  }
};

// logout : clear the jwt cookie
const logout = (req, res) => {
  res.cookie("jwt", "loggedout", {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    secure: process.env.NODE_ENV === "production",
  });
  res.status(200).json({ status: "Success", message: "Logged out successfully" });
};

// protect : check if the user is logged in and has a valid token
const protect = async (req, res, next) => {
  try {
    // 1) Getting token and check if it's there
    let token;
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies?.jwt && req.cookies.jwt !== "loggedout") {
      token = req.cookies.jwt;
    }

    // 2) no token
    if (!token) {
      return res.status(401).json({
        message: "You are not logged in! Please log in to get access.",
      });
    }

    // 3) Verification token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4) Check if user still exists
    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
      return res.status(401).json({
        message: "The user belonging to this token does no longer exist.",
      });
    }

    // 5) Check if user changed password after the token was issued
    if (currentUser.changedPasswordAfter(decoded.iat)) {
      return res.status(401).json({
        message: "User recently changed password! Please log in again.",
      });
    }

    // 6) Grant access to protected route
    req.user = currentUser;
    next();
  } catch (err) {
    res.status(401).json({ message: err.message });
  }
};

// getMe : return currently authenticated user
const getMe = async (req, res) => {
  res.status(200).json({
    status: "Success",
    user: req.user,
  });
};

// updateMe : update user profile and optional avatar via ImageKit
const updateMe = async (req, res) => {
  try {
    if (req.body.password || req.body.passwordConfirm) {
      return res.status(400).json({
        message:
          "This route is not for password updates. Please use /updateMyPassword.",
      });
    }

    const filteredBody = filterObj(req.body, "name", "phoneNumber", "email");

    if (req.body.avatar && typeof req.body.avatar === "string") {
      if (req.body.avatar.startsWith("data:image/")) {
        const uploadResponse = await imagekit.upload({
          file: req.body.avatar,
          fileName: `avatar_${req.user._id}_${Date.now()}.png`,
          folder: "/homelyhub/avatars",
        });
        filteredBody.avatar = {
          url: uploadResponse.url,
          public_id: uploadResponse.fileId,
        };
      } else if (/^https?:\/\//i.test(req.body.avatar)) {
        filteredBody.avatar = {
          url: req.body.avatar,
          public_id: req.user.avatar?.public_id,
        };
      }
    }

    const updatedUser = await User.findByIdAndUpdate(req.user._id, filteredBody, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      status: "Success",
      user: updatedUser,
    });
  } catch (err) {
    if (err.code === 11000) {
      const duplicateField = Object.keys(err.keyPattern || {})[0] || "field";
      return res.status(400).json({
        message: `That ${duplicateField} is already in use.`,
      });
    }
    res.status(400).json({ message: err.message });
  }
};

// updateMyPassword : change password for logged-in user
const updateMyPassword = async (req, res) => {
  try {
    const { passwordCurrent, password, passwordConfirm } = req.body;
    if (!passwordCurrent || !password || !passwordConfirm) {
      return res.status(400).json({
        message:
          "Please provide current password, new password, and password confirmation.",
      });
    }

    const user = await User.findById(req.user._id).select("+password");
    if (!user || !(await user.correctPassword(passwordCurrent, user.password))) {
      return res
        .status(401)
        .json({ message: "Your current password is incorrect." });
    }

    user.password = password;
    user.passwordConfirm = passwordConfirm;
    user.passwordChangedAt = Date.now() - 1000;
    await user.save();

    createSendToken(user, 200, res);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// forgotPassword : send reset link via email (never expose token in response)
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Please provide your email." });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) {
      return res.status(404).json({
        message: "There is no user with that email address.",
      });
    }

    const resetToken = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    const frontendBase = (
      process.env.FRONTEND_URL || "http://localhost:5173"
    ).replace(/\/+$/, "");
    const resetURL = `${frontendBase}/user/resetPassword/${resetToken}`;

    try {
      await sendMail({
        email: user.email,
        subject: "HomelyHub Password Reset (valid for 10 minutes)",
        mailGenContent: forgotPasswordMailGenContent(user.name, resetURL),
      });

      res.status(200).json({
        status: "Success",
        message: "Password reset link has been sent to your email.",
      });
    } catch (mailErr) {
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save({ validateBeforeSave: false });
      return res.status(500).json({
        message:
          mailErr.message ||
          "There was an error sending the reset email. Please try again later.",
      });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// resetPassword : verify reset token & expiry and set new password
const resetPassword = async (req, res) => {
  try {
    const rawToken = req.params.token;
    if (!rawToken) {
      return res.status(400).json({ message: "Reset token is required." });
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    }).select("+passwordResetToken +passwordResetExpires");

    if (!user) {
      return res.status(400).json({
        message: "Password reset token is invalid or has expired.",
      });
    }

    const { password, passwordConfirm } = req.body;
    if (!password || !passwordConfirm) {
      return res.status(400).json({
        message: "Please provide a new password and confirmation.",
      });
    }

    user.password = password;
    user.passwordConfirm = passwordConfirm;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.passwordChangedAt = Date.now() - 1000;
    await user.save();

    createSendToken(user, 200, res);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export {
  signup,
  login,
  logout,
  protect,
  getMe,
  updateMe,
  updateMyPassword,
  forgotPassword,
  resetPassword,
};
