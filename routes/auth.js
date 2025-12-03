const express = require('express');
const authController = require('../controllers/authController');
const { ensureGuest } = require('../middleware/auth');

const router = express.Router();

router.get('/signup', ensureGuest, authController.getSignup);
router.post('/signup', ensureGuest, authController.postSignup);

router.get('/signin', ensureGuest, authController.getSignin);
router.post('/signin', ensureGuest, authController.postSignin);

router.post('/signout', authController.signOut);

module.exports = router;

