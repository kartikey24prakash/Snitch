import cartModel from "../models/cart.model.js";
import productModel from "../models/product.model.js";
import { stockOfVariant } from "../dao/product.dao.js";
import mongoose from "mongoose";
import { createOrder } from "../services/payment.service.js";
import { getCartDetails } from "../dao/cart.dao.js";
import paymentModel from "../models/payment.model.js";
import orderModel from "../models/order.model.js";
import { validatePaymentVerification } from "razorpay/dist/utils/razorpay-utils.js";
import { config } from "../config/config.js";
import asyncHandler from "../utils/asyncHandler.js";

const getResolvedVariant = (product, variantId) => {
    const variants = Array.isArray(product?.variants)
        ? product.variants
        : product?.variants
            ? [product.variants]
            : [];

    return variants.find(item => item._id?.toString?.() === variantId?.toString?.()) || variants[0] || null;
};

export const addToCart = asyncHandler(async (req, res) => {
    const { productId, variantId } = req.params;
    const { quantity = 1 } = req.body;

    const product = await productModel.findOne({
        _id: productId,
        "variants._id": variantId,
    });

    if (!product) {
        return res.status(404).json({
            message: "Product or variant not found",
            success: false,
        });
    }

    const stock = await stockOfVariant(productId, variantId);
    const variant = product.variants.find(item => item._id.toString() === variantId);
    const cart = (await cartModel.findOne({ user: req.user._id })) ||
        (await cartModel.create({ user: req.user._id }));

    const cartItem = cart.items.find(item =>
        item.product.toString() === productId && item.variant?.toString() === variantId,
    );

    if (cartItem) {
        if (cartItem.quantity + quantity > stock) {
            return res.status(400).json({
                message: `Only ${stock} items left in stock, and you already have ${cartItem.quantity} in your cart`,
                success: false,
            });
        }

        cartItem.quantity += quantity;
        await cart.save();

        return res.status(200).json({
            message: "Cart updated successfully",
            success: true,
        });
    }

    if (quantity > stock) {
        return res.status(400).json({
            message: `Only ${stock} items left in stock`,
            success: false,
        });
    }

    cart.items.push({
        product: productId,
        variant: variantId,
        quantity,
        price: variant.price,
    });

    await cart.save();

    return res.status(200).json({
        message: "Product added to cart successfully",
        success: true,
    });
});

export const getCart = asyncHandler(async (req, res) => {
    const user = req.user;

    let cart = await getCartDetails(user._id);

    if (!cart) {
        cart = await cartModel.create({ user: user._id });
    }

    return res.status(200).json({
        message: "Cart fetched successfully",
        success: true,
        cart,
    });
});

export const incrementCartItemQuantity = asyncHandler(async (req, res) => {
    const { productId, variantId } = req.params;

    const product = await productModel.findOne({
        _id: productId,
        "variants._id": variantId,
    });

    if (!product) {
        return res.status(404).json({
            message: "Product or variant not found",
            success: false,
        });
    }

    const cart = await cartModel.findOne({ user: req.user._id });

    if (!cart) {
        return res.status(404).json({
            message: "Cart not found",
            success: false,
        });
    }

    const stock = await stockOfVariant(productId, variantId);

    const itemQuantityInCart = cart.items.find(item => item.product.toString() === productId && item.variant?.toString() === variantId)?.quantity || 0;

    if (itemQuantityInCart + 1 > stock) {
        return res.status(400).json({
            message: `Only ${stock} items left in stock. and you already have ${itemQuantityInCart} items in your cart`,
            success: false,
        });
    }

    await cartModel.findOneAndUpdate(
        { user: req.user._id, "items.product": productId, "items.variant": variantId },
        { $inc: { "items.$.quantity": 1 } },
        { new: true },
    );

    return res.status(200).json({
        message: "Cart item quantity incremented successfully",
        success: true,
    });
});

export const decrementCartItemQuantity = asyncHandler(async (req, res) => {
    const { productId, variantId } = req.params;

    const product = await productModel.findOne({
        _id: productId,
        "variants._id": variantId,
    });

    if (!product) {
        return res.status(404).json({
            message: "Product or variant not found",
            success: false,
        });
    }

    const cart = await cartModel.findOne({ user: req.user._id });

    if (!cart) {
        return res.status(404).json({
            message: "Cart not found",
            success: false,
        });
    }

    const itemQuantityInCart = cart.items.find(item => item.product.toString() === productId && item.variant?.toString() === variantId)?.quantity || 0;

    if (itemQuantityInCart - 1 < 1) {
        return res.status(400).json({
            message: "You must have at least 1 item in your cart",
            success: false,
        });
    }

    await cartModel.findOneAndUpdate(
        { user: req.user._id, "items.product": productId, "items.variant": variantId },
        { $inc: { "items.$.quantity": -1 } },
        { new: true },
    );

    return res.status(200).json({
        message: "Cart item quantity decremented successfully",
        success: true,
    });
});

export const removeCartItem = asyncHandler(async (req, res) => {
    const { productId, variantId } = req.params;

    const cart = await cartModel.findOne({ user: req.user._id });

    if (!cart) {
        return res.status(404).json({
            message: "Cart not found",
            success: false,
        });
    }

    const existingItem = cart.items.find(item => item.product.toString() === productId && item.variant?.toString() === variantId);

    if (!existingItem) {
        return res.status(404).json({
            message: "Cart item not found",
            success: false,
        });
    }

    await cartModel.findOneAndUpdate(
        { user: req.user._id },
        { $pull: { items: { product: productId, variant: variantId } } },
        { new: true },
    );

    return res.status(200).json({
        message: "Cart item removed successfully",
        success: true,
    });
});

export const createOrderController = asyncHandler(async (req, res) => {
    const cart = await getCartDetails(req.user._id);

    if (!cart) {
        return res.status(400).json({
            message: "Cart is empty",
            success: false,
        });
    }

    const { shippingAddress } = req.body;

    const order = await createOrder({ amount: cart.totalPrice, currency: cart.currency });

    await paymentModel.create({
        user: req.user._id,
        razorpay: {
            orderId: order.id,
        },
        price: {
            amount: cart.totalPrice,
            currency: cart.currency,
        },
        shippingAddress: shippingAddress || null,
        orderItems: cart.items.map(item => {
            const resolvedVariant = getResolvedVariant(item.product, item.variant);

            return {
                title: item.product.title,
                productId: item.product._id,
                variantId: item.variant,
                quantity: item.quantity,
                images: resolvedVariant?.images?.length ? resolvedVariant.images : item.product.images,
                description: item.product.description,
                attributes: resolvedVariant?.attributes,
                price: {
                    amount: resolvedVariant?.price?.amount || item.product.price.amount,
                    currency: resolvedVariant?.price?.currency || item.product.price.currency,
                },
            };
        }),
    });

    return res.status(200).json({
        message: "Order created successfully",
        success: true,
        order,
    });
});

export const verifyOrderController = asyncHandler(async (req, res) => {
    const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
    } = req.body;

    const payment = await paymentModel.findOne({
        "razorpay.orderId": razorpay_order_id,
        status: "pending",
    });

    if (!payment) {
        return res.status(400).json({
            message: "Payment not found",
            success: false,
        });
    }

    const isPaymentValid = validatePaymentVerification({
        order_id: razorpay_order_id,
        payment_id: razorpay_payment_id,
    }, razorpay_signature, config.RAZORPAY_KEY_SECRET);

    if (!isPaymentValid) {
        payment.status = "failed";
        await payment.save();

        return res.status(400).json({
            message: "Payment verification failed",
            success: false,
        });
    }

    payment.status = "paid";
    payment.razorpay.paymentId = razorpay_payment_id;
    payment.razorpay.signature = razorpay_signature;

    await payment.save();

    const existingOrder = await orderModel.findOne({ payment: payment._id });

    const savedOrder = existingOrder || await orderModel.create({
        user: payment.user,
        payment: payment._id,
        price: payment.price,
        shippingAddress: payment.shippingAddress || null,
        razorpay: {
            orderId: payment.razorpay.orderId,
            paymentId: payment.razorpay.paymentId,
            signature: payment.razorpay.signature,
        },
        orderItems: payment.orderItems.map(item => ({
            title: item.title,
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
            images: item.images,
            description: item.description,
            attributes: item.attributes,
            price: item.price,
        })),
    });

    await cartModel.findOneAndUpdate(
        { user: payment.user },
        { $set: { items: [] } },
    );

    // Decrement stock for each purchased variant
    await Promise.all(
        savedOrder.orderItems.map(item =>
            productModel.updateOne(
                { _id: item.productId, "variants._id": item.variantId },
                { $inc: { "variants.$.stock": -item.quantity } },
            )
        )
    );

    return res.status(200).json({
        message: "Payment verified successfully",
        success: true,
        order: {
            id: savedOrder._id,
            razorpayOrderId: savedOrder.razorpay.orderId,
        },
    });
});
