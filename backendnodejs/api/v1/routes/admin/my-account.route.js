const express = require('express');
const router = express.Router();
const controller = require('../../controllers/admin/my-account.controller');
const authMiddleware = require('../../middlewares/admin/auth.middleware')


// router.get('/', controller.index);
router.get('/', authMiddleware.requireAuth, controller.index);

module.exports = router;