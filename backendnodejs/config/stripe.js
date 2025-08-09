const express = require('express');
const router = express.Router();

// Load dotenv nếu chưa được load
if (!process.env.STRIPE_SECRET_KEY) {
    require('dotenv').config();
}

// Kiểm tra API key trước khi khởi tạo Stripe
if (!process.env.STRIPE_SECRET_KEY) {
    console.error('❌ STRIPE_SECRET_KEY not found in environment variables');
    console.error('Please check your .env file');
    process.exit(1);
}

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Orders = require('../api/v1/models/order.model');
const Products = require('../api/v1/models/product.model');

console.log('✅ Stripe initialized with key:', process.env.STRIPE_SECRET_KEY.substring(0, 20) + '...');

router.post('/create-checkout-session', async (req, res) => {
    try {
        const { products, totalAmount, fullName, email, phone, address } = req.body;

        const lineItems = products.map(item => ({
            price_data: {
                currency: 'vnd',
                product_data: {
                    name: item.productInfo.title,
                    images: [item.productInfo.thumbnail],
                    description: `Số lượng: ${item.quantity}`,
                },
                unit_amount: Math.round(item.productInfo.priceNew / 25000 * 100),
            },
            quantity: item.quantity,
        }));

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: lineItems,
            mode: 'payment',
            success_url: `${process.env.CLIENT_URL || 'http://localhost:3000'}/cart/order/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.CLIENT_URL || 'http://localhost:3000'}/cart/order`,
            metadata: {
                fullName: fullName || '',
                email: email || '',
                phone: phone || '',
                address: address || '',
                productCount: products.length.toString(),
                totalAmount: totalAmount.toString(),
                ...products.reduce((acc, item, index) => {
                    acc[`product_${index}_id`] = item.productInfo._id;
                    acc[`product_${index}_title`] = item.productInfo.title;
                    acc[`product_${index}_price`] = item.productInfo.priceNew.toString();
                    acc[`product_${index}_quantity`] = item.quantity.toString();
                    acc[`product_${index}_discount`] = (item.productInfo.discountPercentage || 0).toString();
                    return acc;
                }, {})
            },
        });

        console.log('✅ Created Stripe session:', session.id);
        res.json({
            id: session.id,
            url: session.url,
        });

    } catch (error) {
        console.error('❌ Stripe error:', error);
        res.status(500).json({
            error: 'Không thể tạo phiên thanh toán',
            details: error.message,
        });
    }
});

router.get('/verify-stripe-payment', async (req, res) => {
    try {
        const { sessionId } = req.query;

        if (!sessionId) {
            return res.status(400).json({ status: 'error', message: 'Missing session ID' });
        }

        const session = await stripe.checkout.sessions.retrieve(sessionId);

        if (session && session.payment_status === 'paid') {
            const existingOrder = await Orders.findOne({ cart_id: sessionId });

            if (existingOrder) {
                return res.json({
                    status: 'success',
                    message: 'Đơn hàng đã tồn tại',
                    orderId: existingOrder._id,
                    paymentStatus: session.payment_status
                });
            }

            const productCount = parseInt(session.metadata.productCount || '0');
            const products = [];
            for (let i = 0; i < productCount; i++) {
                const product = {
                    product_id: session.metadata[`product_${i}_id`],
                    price: parseInt(session.metadata[`product_${i}_price`]),
                    discountPercentage: parseInt(session.metadata[`product_${i}_discount`] || '0'),
                    quantity: parseInt(session.metadata[`product_${i}_quantity`]),
                };
                products.push(product);
            }

            const order = new Orders({
                cart_id: sessionId,
                userInfo: {
                    fullName: session.metadata.fullName || 'Không rõ',
                    email: session.metadata.email || '',
                    phone: session.metadata.phone || '',
                    address: session.metadata.address || 'Không rõ',
                },
                products: products,
                paymentMethod: 'Stripe', // DÒNG QUAN TRỌNG ĐÃ ĐƯỢC THÊM VÀO ĐỂ KHẮC PHỤC
                status: 'paid'
            });

            await order.save();

            res.json({
                status: 'success',
                message: 'Đơn hàng đã được tạo thành công',
                orderId: order._id
            });
        } else {
            res.status(400).json({ status: 'error', message: 'Thanh toán chưa hoàn thành hoặc session không hợp lệ' });
        }
    } catch (error) {
        console.error('❌ Verify stripe payment error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Không thể xác minh thanh toán Stripe',
            details: error.message
        });
    }
});


router.get('/order/:orderId', async (req, res) => {
    try {
        const order = await Orders.findById(req.params.orderId)
            .populate('products.product_id', '_id title thumbnail priceNew discountPercentage')
            .lean();

        if (!order) {
            return res.status(404).json({ status: 'error', message: 'Không tìm thấy đơn hàng' });
        }

        const dataOrder = {
            ...order,
            products: order.products.map(item => ({
                ...item,
                productInfo: item.product_id,
                totalPrice: item.quantity * item.price * (1 - item.discountPercentage / 100)
            })),
            amount: order.products.reduce((acc, item) => acc + (item.quantity * item.price * (1 - item.discountPercentage / 100)), 0),
        };

        res.json({ status: 'success', message: 'Lấy chi tiết đơn hàng thành công', dataOrder });
    } catch (error) {
        console.error('❌ Get order detail error:', error);
        res.status(500).json({ status: 'error', message: 'Lỗi máy chủ', details: error.message });
    }
});

router.get('/order/history', async (req, res) => {
    try {
        const orders = await Orders.find({})
            .sort({ createdAt: -1 })
            .populate('products.product_id', '_id title thumbnail priceNew discountPercentage')
            .lean();

        const dataOrders = orders.map(order => ({
            ...order,
            products: order.products.map(item => ({
                ...item,
                productInfo: item.product_id,
            })),
        }));

        res.json({ status: 'success', message: 'Lấy danh sách đơn hàng thành công', dataOrders });

    } catch (error) {
        console.error('❌ Get order history error:', error);
        res.status(500).json({ status: 'error', message: 'Lỗi máy chủ', details: error.message });
    }
});

module.exports = router;