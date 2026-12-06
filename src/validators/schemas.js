const Joi = require('joi');

const email = Joi.string().email().required();
const password = Joi.string().min(6).max(64).required();
const code = Joi.string().length(6).pattern(/^\d+$/).required();

module.exports = {
  signup: Joi.object({ name: Joi.string().min(2).max(50).required(), email, password }),
  login: Joi.object({ email, password: Joi.string().required() }),
  verify: Joi.object({ email, code }),
  resend: Joi.object({ email }),
  forgot: Joi.object({ email }),
  reset: Joi.object({ email, code, newPassword: password }),
  createTodo: Joi.object({
    title: Joi.string().min(1).max(100).required(),
    description: Joi.string().allow('').max(500),
    status: Joi.string().valid('pending', 'in-progress', 'completed'),
  }),
  updateTodo: Joi.object({
    title: Joi.string().min(1).max(100),
    description: Joi.string().allow('').max(500),
    status: Joi.string().valid('pending', 'in-progress', 'completed'),
  }).min(1),
  updateProfile: Joi.object({ name: Joi.string().min(2).max(50) }).min(1),
  changePassword: Joi.object({ currentPassword: Joi.string().required(), newPassword: password }),
};
