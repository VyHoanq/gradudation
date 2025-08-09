// D:\Front-end\granduation\backendnodejs\api\v1\routes\stripe.route.js
const express = require('express');
const router = express.Router();
const stripeCtrl = require('../controllers/stripe.controller');

// Webhook xử lý thanh toán thành công – giữ raw body để xác thực
router.post(
    '/api/v1/client/payment/webhook',
    express.raw({ type: 'application/json' }),
    stripeCtrl.handleWebhook
);

// Tạo phiên thanh toán Stripe
router.post(
    '/create-checkout-session',
    express.json(), // đảm bảo body là JSON khi không dùng bodyParser toàn cục
    stripeCtrl.createCheckoutSession
);
router.use('/', require('../../../config/stripe'));

module.exports = router;
