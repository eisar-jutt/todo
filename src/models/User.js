const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const hash = (code) => crypto.createHash('sha256').update(code).digest('hex');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    verificationCode: { type: String, select: false },
    verificationExpires: { type: Date, select: false },
    resetCode: { type: String, select: false },
    resetExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

// type: 'verification' | 'reset'. Returns the plain 6-digit code (only the hash is stored).
userSchema.methods.generateCode = function (type) {
  const code = String(crypto.randomInt(100000, 1000000));
  this[`${type}Code`] = hash(code);
  this[`${type}Expires`] = new Date(Date.now() + 10 * 60 * 1000);
  return code;
};

userSchema.methods.checkCode = function (type, code) {
  return (
    this[`${type}Code`] === hash(String(code)) &&
    this[`${type}Expires`] &&
    this[`${type}Expires`] > Date.now()
  );
};

userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.verificationCode;
    delete ret.verificationExpires;
    delete ret.resetCode;
    delete ret.resetExpires;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
