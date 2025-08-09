const stripe = require('../config/stripeInit');
const Orders = require('../api/v1/models/order.model');
const Product = require('../api/v1/models/product.model');

/**
 * Tạo đơn hàng khi nhận webhook từ Stripe
 * @param {Stripe.Checkout.Session} session 
 */
exports.createOrderFromStripe = async (session) => {
    try {
        // 1. Lấy line_items từ Stripe session
        const lineItems = await stripe.checkout.sessions.listLineItems(session.id, { limit: 100 });

        // 2. Map dữ liệu sản phẩm từ metadata & trừ tồn kho
        const items = await Promise.all(
            lineItems.data.map(async (item, index) => {
                const productId = session.metadata[`product_${index}_id`];
                const price = Number(session.metadata[`product_${index}_price`] || 0);
                const discount = Number(session.metadata[`product_${index}_discount`] || 0);
                const quantity = item.quantity;

                let product = null;
                if (productId) {
                    product = await Product.findById(productId);
                    if (product) {
                        product.stock = Math.max(0, product.stock - quantity);
                        product.outOfStock = product.stock === 0;
                        await product.save();
                    }
                }

                return {
                    product_id: product ? product._id : null,
                    price,
                    quantity,
                    discountPercentage: discount,
                    totalPrice: price * quantity,
                };
            })
        );

        // 3. Tính tổng tiền đơn hàng từ products
        const totalAmount = items.reduce((sum, item) => sum + item.totalPrice, 0);

        // 4. Lưu đơn hàng vào MongoDB
        await Orders.create({
            userInfo: {
                fullName: session.metadata.fullName || 'Unknown',
                email: session.metadata.email || '',
                phone: session.metadata.phone || '',
                address: session.metadata.address || '',
            },
            products: items,
            amount: totalAmount,
            status: 'paid',
            paymentIntentId: session.payment_intent || '',
            stripeSessionId: session.id,
            deleted: false,
            createdAt: new Date()
        });

        console.log('✅ Đã tạo đơn hàng từ Stripe webhook!');
    } catch (err) {
        console.error('❌ Lỗi tạo đơn hàng từ Stripe:', err.message);
    }
};


exports.createOrder = async (orderData) => {
    try {
        const order = await Orders.create(orderData);
        return order;
    } catch (err) {
        console.error('❌ Lỗi khi tạo đơn hàng COD:', err.message);
        throw err;
    }
};