const Todo = require('../models/Todo');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const findOwned = async (id, userId) => {
  const todo = await Todo.findOne({ _id: id, user: userId });
  if (!todo) throw new AppError('Todo not found', 404);
  return todo;
};

exports.createTodo = asyncHandler(async (req, res) => {
  const todo = await Todo.create({ ...req.body, user: req.user._id });
  res.status(201).json({ success: true, data: todo });
});

exports.getTodos = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) filter.title = { $regex: req.query.search, $options: 'i' };

  const todos = await Todo.find(filter).sort('-createdAt');
  res.json({ success: true, count: todos.length, data: todos });
});

exports.getTodo = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await findOwned(req.params.id, req.user._id) });
});

exports.updateTodo = asyncHandler(async (req, res) => {
  const todo = await findOwned(req.params.id, req.user._id);
  Object.assign(todo, req.body);
  await todo.save();
  res.json({ success: true, data: todo });
});

exports.deleteTodo = asyncHandler(async (req, res) => {
  const todo = await findOwned(req.params.id, req.user._id);
  await todo.deleteOne();
  res.json({ success: true, message: 'Todo deleted' });
});
