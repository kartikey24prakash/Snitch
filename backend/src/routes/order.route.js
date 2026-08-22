import express from "express";
import { authenticateUser, authenticateSeller } from "../middlewares/auth.middleware.js";
import { getOrderById, getOrderByReference, getOrders, updateOrderStatus } from "../controllers/order.controller.js";

const router = express.Router();

router.get("/", authenticateUser, getOrders);
router.get("/reference/:razorpayOrderId", authenticateUser, getOrderByReference);
router.get("/:orderId", authenticateUser, getOrderById);

/**
 * @route PATCH /api/orders/:orderId/status
 * @description Update order status (confirmed, processing, shipped, delivered, cancelled)
 * @access Private (Seller only)
 */
router.patch("/:orderId/status", authenticateSeller, updateOrderStatus);

export default router;
