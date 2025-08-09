// D:\Front-end\granduation\backendnodejs\api\v1\routes\client\payment.route.js

const express = require('express');
const router = express.Router();
const controller = require('../../controllers/client/payment.controller');

// Ví dụ: Lỗi có thể nằm ở một dòng nào đó bị comment hoặc sai tên hàm
router.post('/create-checkout-session', controller.createCheckoutSession);
router.get('/stripe/verify/:sessionId', controller.verifyPayment);
router.post('/stripe/webhook', controller.webhookHandler); // Đây là webhook

module.exports = router;