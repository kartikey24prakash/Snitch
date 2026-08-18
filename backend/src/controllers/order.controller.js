import mongoose from "mongoose";
import orderModel from "../models/order.model.js";

export const getOrders = async (req, res) => {
    const orders = await orderModel.find({ user: req.user._id }).sort({ createdAt: -1 });

    return res.status(200).json({
        message: "Orders fetched successfully",
        success: true,
        orders,
    });
};

export const getOrderById = async (req, res) => {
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
};

export const getOrderByReference = async (req, res) => {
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
};
