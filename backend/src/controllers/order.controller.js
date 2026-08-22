import mongoose from "mongoose";
import orderModel from "../models/order.model.js";
import productModel from "../models/product.model.js";
import asyncHandler from "../utils/asyncHandler.js";

const ORDER_STATUSES = ["confirmed", "processing", "shipped", "delivered", "cancelled"];

export const getOrders = asyncHandler(async (req, res) => {
    const orders = await orderModel.find({ user: req.user._id }).sort({ createdAt: -1 });

    return res.status(200).json({
        message: "Orders fetched successfully",
        success: true,
        orders,
    });
});

export const getOrderById = asyncHandler(async (req, res) => {
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        return res.status(400).json({
            message: "Invalid order id",
            success: false,
        });
    }

    const order = await orderModel.findOne({
        _id: orderId,
        user: req.user._id,
    });

    if (!order) {
        return res.status(404).json({
            message: "Order not found",
            success: false,
        });
    }

    return res.status(200).json({
        message: "Order fetched successfully",
        success: true,
        order,
    });
});

export const getOrderByReference = asyncHandler(async (req, res) => {
    const { razorpayOrderId } = req.params;

    const order = await orderModel.findOne({
        user: req.user._id,
        "razorpay.orderId": razorpayOrderId,
    });

    if (!order) {
        return res.status(404).json({
            message: "Order not found",
            success: false,
        });
    }

    return res.status(200).json({
        message: "Order fetched successfully",
        success: true,
        order,
    });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
    const { orderId } = req.params;
    const { status } = req.body;

    if (!ORDER_STATUSES.includes(status)) {
        return res.status(400).json({
            message: `Invalid status. Must be one of: ${ORDER_STATUSES.join(", ")}`,
            success: false,
        });
    }

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        return res.status(400).json({
            message: "Invalid order id",
            success: false,
        });
    }

    const order = await orderModel.findById(orderId);

    if (!order) {
        return res.status(404).json({
            message: "Order not found",
            success: false,
        });
    }

    // Verify at least one item in the order belongs to this seller
    const productIds = order.orderItems.map(item => item.productId);
    const sellerProduct = await productModel.findOne({
        _id: { $in: productIds },
        seller: req.user._id,
    });

    if (!sellerProduct) {
        return res.status(403).json({
            message: "Forbidden",
            success: false,
        });
    }

    order.status = status;
    await order.save();

    return res.status(200).json({
        message: "Order status updated successfully",
        success: true,
        order,
    });
});

export const cancelOrder = asyncHandler(async (req, res) => {
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        return res.status(400).json({
            message: "Invalid order id",
            success: false,
        });
    }

    const order = await orderModel.findOne({
        _id: orderId,
        user: req.user._id,
    });

    if (!order) {
        return res.status(404).json({
            message: "Order not found",
            success: false,
        });
    }

    if (order.status !== "confirmed") {
        return res.status(400).json({
            message: "Only confirmed orders can be cancelled",
            success: false,
        });
    }

    order.status = "cancelled";
    await order.save();

    return res.status(200).json({
        message: "Order cancelled successfully",
        success: true,
        order,
    });
});
