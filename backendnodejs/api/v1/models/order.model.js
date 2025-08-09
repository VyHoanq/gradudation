const mongoose = require('mongoose');

const schema = new mongoose.Schema(
    {
        cart_id: String,
        userInfo: {
            fullName: { type: String, default: "" },
            email: { type: String, default: "" },
            phone: { type: String, default: "" },
            address: { type: String, default: "" },
        },
        products: [
            {
                product_id: String,
                price: Number,
                discountPercentage: Number,
                quantity: Number,
                totalPrice: Number,
            }
        ],
        amount: Number,
        paymentIntentId: String,
        stripeSessionId: String,
        paymentMethod: String,
        status: {
            type: String,
            enum: ["pending", "paid", "success", "failed"],
            default: "pending"
        },
        deleted: {
            type: Boolean,
            default: false,
        },
        deletedAt: Date,
    },
    {
        timestamps: true,
    }
);

const Orders = mongoose.model('orders', schema);
module.exports = Orders;