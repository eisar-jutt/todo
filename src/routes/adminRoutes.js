const router = require('express').Router();
const c = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);
router.get('/users', c.getAllUsers);
router.patch('/users/:id/activate', c.activateUser);
router.patch('/users/:id/deactivate', c.deactivateUser);

module.exports = router;
