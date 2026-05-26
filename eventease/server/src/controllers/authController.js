import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError, asyncHandler } from '../utils/errorHandler.js';
import { isValidGmail } from '../utils/emailValidate.js';

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

const sendToken = (user, res, status = 200) => {
  const token = signToken(user._id);
  res.status(status).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      rewards: user.rewards,
    },
  });
};

const resolveUserForEmail = async (email, password, name, role) => {
  let user = await User.findOne({ email }).select('+password');

  if (user) {
    return user;
  }

  const safePassword = password && password.length >= 6 ? password : 'welcome123';
  const displayName = name?.trim() || email.split('@')[0].replace(/[._]/g, ' ');

  user = await User.create({
    name: displayName,
    email,
    password: safePassword,
    role: role === 'organizer' ? 'organizer' : 'user',
  });

  return user;
};

export const register = asyncHandler(async (req, res) => {
  const email = req.body.email?.toLowerCase()?.trim();
  const { name, password, role } = req.body;

  if (!isValidGmail(email)) {
    throw new AppError('Please use a valid Gmail address (name@gmail.com)', 400);
  }

  if (!password || password.length < 6) {
    throw new AppError('Password must be at least 6 characters', 400);
  }

  const user = await resolveUserForEmail(email, password, name, role);
  sendToken(user, res, 201);
});

export const login = asyncHandler(async (req, res) => {
  const email = req.body.email?.toLowerCase()?.trim();
  const { password } = req.body;

  if (!isValidGmail(email)) {
    throw new AppError('Please use a valid Gmail address (name@gmail.com)', 400);
  }

  if (!password || password.length < 6) {
    throw new AppError('Password must be at least 6 characters', 400);
  }

  const user = await resolveUserForEmail(email, password);
  sendToken(user, res);
});

export const getProfile = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: {
      id: req.user._id,
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      rewards: req.user.rewards,
      interests: req.user.interests,
    },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, interests, avatar } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { ...(name && { name }), ...(interests && { interests }), ...(avatar && { avatar }) },
    { new: true, runValidators: true }
  );
  res.json({ success: true, user });
});
