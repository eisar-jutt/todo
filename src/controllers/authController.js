const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const sendEmail = require('../utils/sendEmail');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const sendCode = (user, code, purpose) =>
  sendEmail({
    to: user.email,
    subject: purpose === 'verification' ? 'Verify your account' : 'Reset your password',
    text: `Your ${purpose} code is ${code}. It expires in 10 minutes.`,
  });

exports.signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.findOne({ email })) throw new AppError('Email already registered', 409);

  const user = new User({ name, email, password });
  const code = user.generateCode('verification');
  await user.save();
  await sendCode(user, code, 'verification');

  res.status(201).json({
    success: true,
    message: 'Signup successful. Verification code sent to your email',
    data: user,
  });
});

exports.verifyAccount = asyncHandler(async (req, res) => {
  const { email, code } = req.body;
  const user = await User.findOne({ email }).select('+verificationCode +verificationExpires');
  if (!user) throw new AppError('User not found', 404);
  if (user.isVerified) throw new AppError('Account already verified', 400);
  if (!user.checkCode('verification', code)) throw new AppError('Invalid or expired code', 400);

  user.isVerified = true;
  user.verificationCode = undefined;
  user.verificationExpires = undefined;
  await user.save();

  res.json({ success: true, message: 'Account verified. You can now log in' });
});

exports.resendVerification = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) throw new AppError('User not found', 404);
  if (user.isVerified) throw new AppError('Account already verified', 400);

  const code = user.generateCode('verification');
  await user.save();
  await sendCode(user, code, 'verification');

  res.json({ success: true, message: 'Verification code resent' });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw new AppError('Invalid email or password', 401);
  if (!user.isVerified) throw new AppError('Please verify your account first', 403);
  if (!user.isActive) throw new AppError('Your account has been deactivated', 403);

  res.json({ success: true, token: signToken(user._id), data: user });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (user) {
    const code = user.generateCode('reset');
    await user.save();
    await sendCode(user, code, 'reset');
  }
  // Same response either way so emails can't be enumerated
  res.json({ success: true, message: 'If that email exists, a reset code has been sent' });
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const { email, code, newPassword } = req.body;
  const user = await User.findOne({ email }).select('+resetCode +resetExpires');
  if (!user || !user.checkCode('reset', code)) throw new AppError('Invalid or expired code', 400);

  user.password = newPassword;
  user.resetCode = undefined;
  user.resetExpires = undefined;
  await user.save();

  res.json({ success: true, message: 'Password reset successful. You can now log in' });
});
