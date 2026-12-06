const router = require('express').Router();
const c = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const s = require('../validators/schemas');

router.use(protect);
router.get('/me', c.getProfile);
router.put('/me', validate(s.updateProfile), c.updateProfile);
router.patch('/me/password', validate(s.changePassword), c.changePassword);

module.exports = router;
