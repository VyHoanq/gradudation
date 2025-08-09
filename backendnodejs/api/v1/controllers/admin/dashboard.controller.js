const OrderModel = require('../../models/order.model');
const UserModel = require('../../models/users.model');
const ProductModel = require('../../models/product.model');
const moment = require('moment');

module.exports.index = async (req, res) => {
    try {
        const find = { deleted: false };

        // 🔹 Khoảng thời gian từ 1/7/2024 đến thời điểm hiện tại
        const startDate = moment('2024-07-01').startOf('day').toDate();
        const endDate = moment().endOf('day').toDate();

        // 🔹 Thống kê đơn hàng (số lượng sản phẩm bán theo tháng)
        const dataOrder = await OrderModel.aggregate([
            {
                $match: {
                    ...find,
                    updatedAt: { $gte: startDate, $lte: endDate }
                }
            },
            { $unwind: "$products" },
            {
                $group: {
                    _id: {
                        month: { $month: "$updatedAt" },
                        year: { $year: "$updatedAt" }
                    },
                    totalQuantity: { $sum: "$products.quantity" }
                }
            },
            {
                $project: {
                    _id: 0,
                    day: {
                        $concat: [
                            { $toString: "$_id.month" },
                            "/",
                            { $toString: "$_id.year" }
                        ]
                    },
                    timestamp: {
                        $dateFromParts: {
                            year: "$_id.year",
                            month: "$_id.month",
                            day: 1
                        }
                    },
                    quantity: "$totalQuantity"
                }
            },
            { $sort: { timestamp: 1 } }
        ]);

        // 🔹 Tính tổng giá trị đơn hàng theo tháng
        const price = await OrderModel.aggregate([
            {
                $match: {
                    ...find,
                    createdAt: { $gte: startDate, $lte: endDate }
                }
            },
            { $unwind: "$products" },
            {
                $addFields: {
                    productPrice: {
                        $multiply: [
                            "$products.price",
                            { $subtract: [1, { $divide: ["$products.discountPercentage", 100] }] },
                            "$products.quantity"
                        ]
                    }
                }
            },
            {
                $group: {
                    _id: {
                        month: { $month: "$createdAt" },
                        year: { $year: "$createdAt" }
                    },
                    totalPrice: { $sum: "$productPrice" }
                }
            },
            {
                $project: {
                    _id: 0,
                    day: {
                        $concat: [
                            { $toString: "$_id.month" },
                            "/",
                            { $toString: "$_id.year" }
                        ]
                    },
                    timestamp: {
                        $dateFromParts: {
                            year: "$_id.year",
                            month: "$_id.month",
                            day: 1
                        }
                    },
                    price: "$totalPrice"
                }
            },
            { $sort: { timestamp: 1 } }
        ]);

        // 🔹 Sản phẩm bán chạy nhất (toàn bộ thời gian)
        const bestSelling = await OrderModel.aggregate([
            { $match: find },
            { $unwind: "$products" },
            {
                $group: {
                    _id: "$products.product_id",
                    totalSold: { $sum: "$products.quantity" }
                }
            },
            { $sort: { totalSold: -1 } },
            { $limit: 1 }
        ]);

        let bestSellingProduct = null;
        if (bestSelling.length > 0) {
            const product = await ProductModel.findById(bestSelling[0]._id);
            if (product) {
                bestSellingProduct = {
                    productId: product._id,
                    title: product.title,
                    thumbnail: product.thumbnail,
                    totalSold: bestSelling[0].totalSold
                };
            }
        }

        // 🔹 Top 10 sản phẩm bán chạy từ 1/7/2024 đến nay
        const bestSellingWeekly = await OrderModel.aggregate([
            {
                $match: {
                    deleted: false,
                    createdAt: { $gte: startDate, $lte: endDate }
                }
            },
            { $unwind: "$products" },
            {
                $group: {
                    _id: "$products.product_id",
                    totalSold: { $sum: "$products.quantity" }
                }
            },
            { $sort: { totalSold: -1 } },
            { $limit: 10 }
        ]);

        const bestSellingWeeklyWithDetails = await Promise.all(
            bestSellingWeekly.map(async (item) => {
                const product = await ProductModel.findById(item._id);
                if (product) {
                    return {
                        productId: product._id,
                        title: product.title,
                        totalSold: item.totalSold
                    };
                }
                return null;
            })
        );

        const topSellingChart = bestSellingWeeklyWithDetails.filter(p => p !== null);

        // 🔹 Tổng đơn hàng và người dùng (không xóa)
        const totalOrder = await OrderModel.countDocuments(find);
        const totalUsers = await UserModel.countDocuments(find);
        const totalPrice = price.reduce((sum, item) => sum + item.price, 0);

        // ✅ Trả về kết quả
        res.json({
            status: 'success',
            dataOrder,
            totalOrder,
            totalUsers,
            totalPrice,
            price,
            bestSellingProduct,
            topSellingChart
        });

    } catch (error) {
        console.error("Error in dashboard index:", error);
        res.status(500).json({ status: 'error', message: 'Internal server error' });
    }
};
