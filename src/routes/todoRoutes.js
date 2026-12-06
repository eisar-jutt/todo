const router = require('express').Router();
const c = require('../controllers/todoController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const s = require('../validators/schemas');

router.use(protect);
router.route('/').post(validate(s.createTodo), c.createTodo).get(c.getTodos);
router.route('/:id').get(c.getTodo).put(validate(s.updateTodo), c.updateTodo).delete(c.deleteTodo);

module.exports = router;
