// =================== controllers/admin/order.controller.js ===================

const OrdersModel = require("../../models/order.model");
const ProductModel = require("../../models/product.model");

/* Helper: thêm thông tin sản phẩm (title, thumbnail, outOfStock) */
const enrichProducts = async (products) =>
    Promise.all(
        products.map(async (item) => {
            const product = await ProductModel.findById(item.product_id)
                .select("title thumbnail outOfStock")
                .lean();

            return {
                ...item,
                productInfo: {
                    title: product?.title || "Sản phẩm không tồn tại",
                    thumbnail: product?.thumbnail || null,
                    outOfStock: product?.outOfStock ?? false,
                },
            };
        })
    );

// [GET] /admin/orders
exports.index = async (req, res) => {
    try {
        const orders = await OrdersModel.find({ deleted: false })
            .sort({ createdAt: -1 })
            .lean();

        const enriched = await Promise.all(
            orders.map(async (order) => ({
                ...order,
                userInfo: order.userInfo || {},
                products: await enrichProducts(order.products),
            }))
        );

        res.json({ dataOrders: enriched });
    } catch (err) {
        console.error("Lỗi lấy danh sách đơn:", err);
        res.status(500).json({ error: "Lỗi khi lấy dữ liệu đơn hàng" });
    }
};

// [PATCH] /admin/orders/:id/status
exports.patchStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const VALID_STATUSES = ["pending", "paid", "success", "failed"];
        if (!VALID_STATUSES.includes(status)) {
            return res.status(400).json({ message: "Trạng thái không hợp lệ" });
        }

        const order = await OrdersModel.findById(id);
        if (!order) {
            return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
        }

        // Nếu đơn được chuyển sang 'success' và không phải thanh toán online
        if (status === "success" && order.status !== "success" && !order.paymentIntentId) {
            for (const item of order.products) {
                if (!item.product_id) continue;
                const product = await ProductModel.findById(item.product_id);
                if (product) {
                    product.stock = Math.max(0, product.stock - item.quantity);
                    product.outOfStock = product.stock === 0;
                    await product.save();
                }
            }
        }

        order.status = status;
        await order.save();

        res.json({ message: "Cập nhật trạng thái thành công" });
    } catch (err) {
        console.error("Lỗi cập nhật trạng thái:", err);
        res.status(500).json({ message: "Lỗi khi cập nhật đơn hàng" });
    }
};

// [GET] /admin/orders/:id
exports.detailOrder = async (req, res) => {
    try {
        const order = await OrdersModel.findById(req.params.id).lean();
        if (!order) {
            return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
        }

        order.userInfo = order.userInfo || {};
        order.products = await enrichProducts(order.products);

        res.json({ dataOrder: order });
    } catch (err) {
        console.error("Lỗi chi tiết đơn hàng:", err);
        res.status(500).json({ error: "Lỗi khi lấy dữ liệu" });
    }
};

// [DELETE] /admin/orders/:id
exports.deleteOrder = async (req, res) => {
    try {
        const order = await OrdersModel.findByIdAndUpdate(
            req.params.id,
            { deleted: true },
            { new: true }
        );

        if (!order) {
            return res.status(404).json({ message: "Không tìm thấy đơn hàng để xoá" });
        }

        res.json({ message: "Đơn hàng đã được đánh dấu xoá" });
    } catch (err) {
        console.error("Lỗi xóa đơn hàng:", err);
        res.status(500).json({ message: "Lỗi khi xoá đơn hàng" });
    }
};
