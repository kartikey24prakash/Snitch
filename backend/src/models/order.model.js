import mongoose from "mongoose";
import priceSchema from "./price.schema.js";

const addressSchema = new mongoose.Schema({
    fullname: String,
    line1: { type: String, required: true },
    line2: String,
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    country: { type: String, default: "India" },
    phone: String,
}, { _id: false });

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
    shippingAddress: {
        type: addressSchema,
        required: false,
    },
}, { timestamps: true });

const orderModel = mongoose.model("order", orderSchema);

export default orderModel;
