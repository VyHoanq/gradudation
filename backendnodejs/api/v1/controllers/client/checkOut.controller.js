// D:\Front-end\granduation\backendnodejs\api\v1\controllers\client\checkOut.controller.js
const CheckOutModel = require("../../models/order.model");
const CartModel = require("../../models/carts.model");
const ProductModel = require("../../models/product.model");
const { createOrder } = require("../../../../services/order.services");
const newPrice = require("../../../../helpers/newPrice.helper");

/* Helper dùng riêng trong controller */
async function createDetailOrder(orderId) {
    const order = await CheckOutModel.findById(orderId);
    if (!order) return null;
    await enrichOrder(order);
    order._doc.orderTotalPrice = order.products.reduce(
        (sum, i) => sum + i.totalPrice, 0
    );
    return order;
}

async function enrichOrder(order) {
    const enrichedProducts = await Promise.all(
        order.products.map(async (item) => {
            const info = await ProductModel.findById(item.product_id)
                .select("title thumbnail");

            if (!info) {
                console.warn(`Sản phẩm với ID ${item.product_id} không được tìm thấy.`);
                return {
                    ...item._doc,
                    productInfo: { title: "Không tìm thấy", thumbnail: "" },
                    priceNew: 0,
                    totalPrice: 0,
                };
            }

            const priceNew = newPrice.newPriceProductDetail({
                price: item.price,
                discountPercentage: item.discountPercentage,
            });
            return {
                ...item._doc,
                productInfo: info,
                priceNew,
                totalPrice: priceNew * item.quantity,
            };
        })
    );
    order._doc.products = enrichedProducts;
    return order.toObject ? order.toObject() : order;
}

/* 1. Hiển thị trang Checkout (lấy giỏ hàng) */
module.exports.index = async (req, res) => {
    const cartId = req.cookies.cartId;
    const dataCart = await CartModel.findOne({ _id: cartId });
    if (dataCart?.products?.length) {
        for (const item of dataCart.products) {
            const productInfo = await ProductModel.findById(item.product_id)
                .select("title thumbnail slug price discountPercentage");

            productInfo._doc.priceNew = newPrice.newPriceProductDetail(productInfo);
            item._doc.productInfo = productInfo;
            item._doc.totalPrice = productInfo._doc.priceNew * item.quantity;
        }
    }
    dataCart._doc.totalPrice = dataCart.products.reduce(
        (sum, i) => sum + i._doc.totalPrice, 0
    );
    res.json({ dataCart });
};

/* 2. Người dùng ấn “ĐẶT HÀNG” (COD) */
module.exports.order = async (req, res) => {
    try {
        const cartId = req.cookies.cartId;
        const userInfo = req.body;

        const cart = await CartModel.findById(cartId);
        if (!cart || !cart.products.length) {
            return res.status(400).json({ error: "Giỏ hàng trống" });
        }

        const products = await Promise.all(
            cart.products.map(async (p) => {
                const info = await ProductModel.findById(p.product_id)
                    .select("price discountPercentage");
                return {
                    product_id: p.product_id,
                    price: info.price,
                    discountPercentage: info.discountPercentage,
                    quantity: p.quantity,
                };
            })
        );

        const totalAmount = products.reduce((sum, p) => {
            const discountedPrice = p.price * (1 - p.discountPercentage / 100);
            return sum + discountedPrice * p.quantity;
        }, 0);

        const orderPayload = {
            cart_id: cartId,
            userInfo,
            products,
            totalAmount,
            status: "pending",
            paymentMethod: "COD",
            createdAt: new Date()
        };
        console.log("sdadawfd", orderPayload);
        const order = await createOrder(orderPayload);

        await CartModel.updateOne({ _id: cartId }, { products: [] });

        return res.json({
            status: "success",
            message: "Mua hàng thành công (COD).",
            order: {
                _id: order._id,
                userInfo: order.userInfo,
                totalAmount: order.totalAmount,
                paymentMethod: order.paymentMethod, // Đảm bảo trường này được trả về
                createdAt: order.createdAt
            }
        });
    } catch (err) {
        console.error("Order COD error:", err);
        return res.status(500).json({ error: "Lỗi khi tạo đơn hàng COD" });
    }
};

/* 3. Trang “Đặt hàng thành công” */
module.exports.success = async (req, res) => {
    const { orderId } = req.params;
    const order = await createDetailOrder(orderId);
    if (!order) return res.status(404).json({ error: "Không tìm thấy đơn" });
    res.json({ status: "success", order });
};

/* 4. Lịch sử đơn hàng của người dùng */
module.exports.orderHistory = async (req, res) => {
    try {
        const cartId = req.cookies.cartId;
        const orders = await CheckOutModel.find({ cart_id: cartId });

        const dataOrders = await Promise.all(
            orders.map(async (o) => await enrichOrder(o))
        );
        res.json({ dataOrders });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Lỗi khi lấy dữ liệu" });
    }
};

module.exports.codSuccess = async (req, res) => {
    try {
        const { orderId } = req.params;
        if (!orderId) {
            return res.status(400).json({ message: 'Missing order ID' });
        }
        const order = await CheckOutModel.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        res.status(200).json({
            status: 'success',
            message: 'COD order success',
            order: {
                id: order._id,
                email: order?.email || 'N/A',
                amount: order?.totalAmount || 0,
                paymentMethod: order?.paymentMethod || 'COD',
                status: order?.status || 'pending',
            },
        });
    } catch (error) {
        console.error('COD Success Error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

/* 5. Lấy chi tiết đơn hàng (Trả về JSON cho frontend) */
module.exports.getOrderDetail = async (req, res) => {
    try {
        const { id } = req.params;
        const order = await createDetailOrder(id);

        if (!order) {
            return res.status(404).json({
                status: "error",
                message: "Không tìm thấy đơn hàng."
            });
        }
        order.paymentMethod = order.paymentMethod || 'N/A';

        res.status(200).json({
            status: "success",
            dataOrder: order
        });
    } catch (error) {
        console.error('Lỗi khi lấy chi tiết đơn hàng:', error);
        res.status(500).json({
            status: "error",
            message: "Lỗi server nội bộ."
        });
    }
};

/* 6. --- ENDPOINT MỚI CHO STRIPE --- */
module.exports.verifyStripePayment = async (req, res) => {
    try {
        const { sessionId } = req.query; // Nhận sessionId từ query params

        // Tìm đơn hàng trong database dựa trên stripeSessionId
        const order = await CheckOutModel.findOne({ stripeSessionId: sessionId });

        if (!order) {
            return res.status(404).json({
                status: "error",
                message: "Không tìm thấy đơn hàng Stripe với session ID này."
            });
        }

        res.status(200).json({
            status: "success",
            message: "Xác minh thanh toán thành công",
            orderId: order._id,
        });
    } catch (error) {
        console.error('Lỗi khi xác minh thanh toán Stripe:', error);
        res.status(500).json({
            status: "error",
            message: "Lỗi server nội bộ khi xác minh Stripe."
        });
    }
};