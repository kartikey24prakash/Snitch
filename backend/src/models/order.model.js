import mongoose from "mongoose";
import priceSchema from "./price.schema.js";

const orderItemSchema = new mongoose.Schema({
    title: String,
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
    },
    variantId: mongoose.Schema.Types.ObjectId,
    quantity: Number,
    images: [{ url: String }],
    description: String,
    attributes: {
        type: Map,
        of: String,
    },
    price: priceSchema,
}, {
    _id: false,
});

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true,
    },
    payment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "payment",
        required: true,
        unique: true,
    },
    status: {
        type: String,
        enum: ["confirmed", "processing", "shipped", "delivered", "cancelled"],
        default: "confirmed",
    },
    price: {
        type: priceSchema,
        required: true,
    },
    razorpay: {
        orderId: String,
        paymentId: String,
        signature: String,
    },
    orderItems: [orderItemSchema],
}, { timestamps: true });

const orderModel = mongoose.model("order", orderSchema);

export default orderModel;
