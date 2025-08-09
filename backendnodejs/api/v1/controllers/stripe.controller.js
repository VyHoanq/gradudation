// D:\Front-end\granduation\backendnodejs\api\v1\controllers\stripe.controller.js
const stripe = require('../../../config/stripeInit');
const { createOrderFromStripe } = require('../../../services/order.services');

// Xử lý webhook Stripe
exports.handleWebhook = async (req, res) => {
    const sig = req.headers['stripe-signature'];
    const secret = process.env.STRIPE_WEBHOOK_SECRET;

    let event;
    try {
        event = stripe.webhooks.constructEvent(req.body, sig, secret);
    } catch (err) {
        console.error('❌ Stripe Webhook Error:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === 'checkout.session.completed') {
        try {
            await createOrderFromStripe(event.data.object);
        } catch (error) {
            console.error('❌ Failed to create order from Stripe:', error);
        }
    }

    res.json({ received: true });
};

// Tạo phiên thanh toán Stripe
exports.createCheckoutSession = async (req, res) => {
    try {
        // Lấy tất cả dữ liệu từ req.body, không destructuring các trường form
        const body = req.body || {};
        const products = body.products || [];
        const totalAmount = body.totalAmount || 0;
        const fullName = body.fullName || '';
        const email = body.email || '';
        const phone = body.phone || '';
        const address = body.address || '';

        if (!Array.isArray(products) || products.length === 0) {
            return res.status(400).json({ error: 'No products in cart.' });
        }

        const lineItems = products.map((item) => {
            // Thêm kiểm tra an toàn cho item.productInfo
            const productInfo = item.productInfo || {};

            return {
                price_data: {
                    currency: 'usd',
                    product_data: {
                        name: productInfo.title || 'Unknown Product',
                        images: [productInfo.thumbnail].filter(Boolean),
                        description: `Số lượng: ${item.quantity || 1}`,
                    },
                    unit_amount: Math.round((productInfo.priceNew || 0) / 25000 * 100),
                },
                quantity: item.quantity || 1,
            };
        });

        const metadata = {
            totalAmount: totalAmount.toString(),
            productCount: products.length.toString(),
            fullName: fullName || 'N/A', 
            email: email || 'N/A',       
            phone: phone || 'N/A',       
            address: address || 'N/A',   
            ...products.reduce((acc, item, index) => {
                const productInfo = item.productInfo || {};
                acc[`product_${index}_id`] = productInfo._id ? productInfo._id.toString() : 'N/A';
                acc[`product_${index}_price`] = productInfo.priceNew ? productInfo.priceNew.toString() : '0';
                acc[`product_${index}_quantity`] = item.quantity ? item.quantity.toString() : '0';
                acc[`product_${index}_discount`] = productInfo.discountPercentage ? productInfo.discountPercentage.toString() : '0';
                return acc;
            }, {})
        };

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: lineItems,
            mode: 'payment',
            success_url: `${process.env.CLIENT_URL}/cart/order/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.CLIENT_URL}/cart/order`,
            metadata,
        });

        return res.json({ id: session.id, url: session.url });
    } catch (err) {
        console.error('❌ Stripe Checkout Error:', err.message);
        res.status(500).json({ error: err.message });
    }
};