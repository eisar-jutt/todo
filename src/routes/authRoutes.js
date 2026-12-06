const router = require('express').Router();
const c = require('../controllers/authController');
const validate = require('../middleware/validate');
const s = require('../validators/schemas');

router.post('/signup', validate(s.signup), c.signup);
router.post('/login', validate(s.login), c.login);
router.post('/verify-account', validate(s.verify), c.verifyAccount);
router.post('/resend-verification', validate(s.resend), c.resendVerification);
router.post('/forgot-password', validate(s.forgot), c.forgotPassword);
router.post('/reset-password', validate(s.reset), c.resetPassword);

module.exports = router;
