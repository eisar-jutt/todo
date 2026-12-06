const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// ---- User ----
exports.getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  req.user.name = req.body.name ?? req.user.name;
  await req.user.save();
  res.json({ success: true, data: req.user });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(req.body.currentPassword))) throw new AppError('Current password is incorrect', 400);

  user.password = req.body.newPassword;
  await user.save();
  res.json({ success: true, message: 'Password changed successfully' });
});

// ---- Admin ----
exports.getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort('-createdAt');
  res.json({ success: true, count: users.length, data: users });
});

const setActive = (value) =>
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) throw new AppError('User not found', 404);
    if (user.role === 'admin' && !value) throw new AppError('Admin accounts cannot be deactivated', 400);

    user.isActive = value;
    await user.save();
    res.json({ success: true, message: `User ${value ? 'activated' : 'deactivated'}`, data: user });
  });

exports.activateUser = setActive(true);
exports.deactivateUser = setActive(false);
