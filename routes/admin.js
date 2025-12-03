const express = require('express');
const adminController = require('../controllers/adminController');
const { ensureAdmin, ensureAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', ensureAuth, ensureAdmin, adminController.getDashboard);
router.post('/movies', ensureAuth, ensureAdmin, adminController.postMovie);
router.get('/movies/:id/edit', ensureAuth, ensureAdmin, adminController.getEditMovie);
router.post('/movies/:id', ensureAuth, ensureAdmin, adminController.putMovie);
router.post('/movies/:id/delete', ensureAuth, ensureAdmin, adminController.deleteMovie);

module.exports = router;

