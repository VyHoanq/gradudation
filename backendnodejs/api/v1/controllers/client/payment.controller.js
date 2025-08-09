
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const Orders = require("../../models/order.model");
const { createOrder } = require("../../../../services/order.services");

/*     POST /api/v1/payment/stripe/create-checkout-session                    */
/* -------------------------------------------------------------------------- */
exports.createCheckoutSession = async (req, res, next) => {
    try {
        const { cartId, products, userInfo, totalAmount } = req.body;

        if (!products || products.length === 0) {
            return res.status(400).json({ error: "Không có sản phẩm trong giỏ hàng." });
        }

        const line_items = products.map((item) => {
            const price = Math.round(item.priceNew);

            return {
                price_data: {
                    currency: "vnd", // Đã khai báo VND
                    product_data: {
                        name: item.title,
                        images: [item.thumbnail],
                    },
                    unit_amount: price, // Đã sửa để đảm bảo là số nguyên VND
                },
                quantity: item.quantity,
            };
        });

        const metadata = {
            cartId,
            ...userInfo,
            productCount: products.length,
            // Lưu tổng tiền gốc vào metadata để dùng khi tạo đơn hàng
            totalAmount: totalAmount ? totalAmount.toString() : '0',
        };

        products.forEach((item, i) => {
            metadata[`product_${i}_id`] = item.product_id;
            metadata[`product_${i}_price`] = item.priceNew; // Lưu giá mới để tránh lỗi
            metadata[`product_${i}_discount`] = item.discountPercentage;
            metadata[`product_${i}_quantity`] = item.quantity;
        });

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items,
            mode: "payment",
            // Sử dụng totalAmount để kiểm tra giới hạn tối thiểu của Stripe
            success_url: `${process.env.FRONT_END_URL}/cart/order/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.FRONT_END_URL}/cart/order/failed`,
            metadata,
            customer_email: userInfo.email,
            shipping_address_collection: {
                allowed_countries: ['VN'],
            }
        });

        res.json({ url: session.url });
    } catch (err) {
        next(err);
    }
};

/*    GET /api/v1/payment/stripe/verify/:sessionId                            */
/* -------------------------------------------------------------------------- */
exports.verifyPayment = async (req, res, next) => {
    try {
        const { sessionId } = req.params;

        const session = await stripe.checkout.sessions.retrieve(sessionId);

        if (session.payment_status !== 'paid') {
            return res.status(400).json({ message: 'Thanh toán chưa hoàn tất' });
        }

        let order = await Orders.findOne({ cart_id: sessionId });
        if (!order) {
            const count = Number(session.metadata.productCount || 0);
            const products = Array.from({ length: count }).map((_, i) => ({
                product_id: session.metadata[`product_${i}_id`],
                // Cần đảm bảo priceNew được lưu đúng
                priceNew: Number(session.metadata[`product_${i}_price`]),
                discountPercentage: Number(session.metadata[`product_${i}_discount`] || 0),
                quantity: Number(session.metadata[`product_${i}_quantity`]),
            }));

            // Lấy thông tin khách hàng từ session.customer_details và session.shipping_details
            const stripeCustomerName = session.customer_details?.name || session.shipping_details?.name;
            const stripeCustomerEmail = session.customer_details?.email;
            const stripeCustomerPhone = session.customer_details?.phone;

            const stripeCustomerAddress = [
                session.shipping_details?.address?.line1,
                session.shipping_details?.address?.line2,
                session.shipping_details?.address?.city,
                session.shipping_details?.address?.state,
                session.shipping_details?.address?.postal_code,
                session.shipping_details?.address?.country,
            ].filter(Boolean).join(', ');

            const orderPayload = {
                cart_id: sessionId,
                userInfo: {
                    fullName: stripeCustomerName || session.metadata.fullName || '',
                    email: stripeCustomerEmail || session.metadata.email || '',
                    phone: stripeCustomerPhone || session.metadata.phone || '',
                    address: stripeCustomerAddress || session.metadata.address || '',
                },
                products,
                // Lấy tổng tiền từ metadata nếu có, hoặc từ session
                totalAmount: Number(session.metadata.totalAmount) || session.amount_total,
                status: 'paid',
                paymentMethod: 'Stripe',
                paymentIntentId: session.payment_intent,
            };
            order = await createOrder(orderPayload);
        }

        return res.status(201).json({
            orderId: order._id,
            // Sử dụng amount từ order đã lưu thay vì session.amount_total
            amountTotal: order.amount,
            customerEmail: order.userInfo.email,
            message: 'Đơn hàng đã lưu với trạng thái "paid"',
        });
    } catch (err) {
        return next(err);
    }
};

/* 3. XỬ LÝ WEBHOOK TỪ STRIPE (Đây là nơi tạo đơn hàng của bạn) */
/*     POST /api/v1/payment/stripe/webhook                                   */
/* -------------------------------------------------------------------------- */
exports.webhookHandler = async (req, res) => {
    // ... (Giữ nguyên logic xác thực webhook) ...
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
        event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    } catch (err) {
        console.error(`Webhook signature verification failed.`, err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === 'checkout.session.completed') {
        const session = event.data.object;

        try {
            let order = await Orders.findOne({ cart_id: session.id });
            if (order) {
                console.log(`Đơn hàng đã tồn tại cho session ${session.id}`);
                return res.status(200).end();
            }

            // ... (Giữ nguyên logic lấy thông tin khách hàng từ session) ...
            const stripeCustomerName = session.customer_details?.name || session.shipping_details?.name;
            const stripeCustomerEmail = session.customer_details?.email;
            const stripeCustomerPhone = session.customer_details?.phone;
            const stripeCustomerAddress = [
                session.shipping_details?.address?.line1,
                session.shipping_details?.address?.line2,
                session.shipping_details?.address?.city,
                session.shipping_details?.address?.state,
                session.shipping_details?.address?.postal_code,
                session.shipping_details?.address?.country,
            ].filter(Boolean).join(', ');

            // Khôi phục product list từ metadata
            const count = Number(session.metadata.productCount || 0);
            const products = Array.from({ length: count }).map((_, i) => ({
                product_id: session.metadata[`product_${i}_id`],
                // Cần đảm bảo priceNew được lưu đúng
                priceNew: Number(session.metadata[`product_${i}_price`]),
                discountPercentage: Number(session.metadata[`product_${i}_discount`] || 0),
                quantity: Number(session.metadata[`product_${i}_quantity`]),
            }));

            const orderPayload = {
                cart_id: session.id, // Dùng session.id để làm cart_id
                userInfo: {
                    fullName: stripeCustomerName || session.metadata.fullName || '',
                    email: stripeCustomerEmail || session.metadata.email || '',
                    phone: stripeCustomerPhone || session.metadata.phone || '',
                    address: stripeCustomerAddress || session.metadata.address || '',
                },
                products,
                // Lấy tổng tiền từ metadata nếu có, hoặc từ session
                totalAmount: Number(session.metadata.totalAmount) || session.amount_total,
                status: 'paid',
                paymentMethod: 'Stripe',
                paymentIntentId: session.payment_intent,
            };

            const newOrder = await createOrder(orderPayload);
            console.log(`✅ Đã tạo đơn hàng mới từ Stripe webhook! Order ID: ${newOrder._id}`);

        } catch (error) {
            console.error('Lỗi khi xử lý checkout.session.completed:', error);
            return res.status(500).json({ error: 'Internal Server Error' });
        }
    }

    res.status(200).end();
};