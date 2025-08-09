const express = require('express');
const router = express.Router();
const controller = require('../../controllers/client/checkOut.controller');
// const controller = require('../../controllers/client/cart.controller');


router.get('/', controller.index);
router.post('/order', controller.order);

router.get('/success/:orderId', controller.success);
router.get('/order/history', controller.orderHistory);
// router.get('/cod-success/:orderId', controller.codSuccess);
// Thêm dòng này để tạo route API chung cho chi tiết đơn hàng
router.get('/order/:id', controller.getOrderDetail);

// --- DÒNG MỚI ĐƯỢC THÊM VÀO ĐÂY ---
// Route để xác minh thanh toán Stripe và lấy orderId
router.get('/verify-stripe-payment', controller.verifyStripePayment);

module.exports = router;