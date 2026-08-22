import express from "express";
import { authenticateUser, authenticateSeller } from "../middlewares/auth.middleware.js";
import { getOrderById, getOrderByReference, getOrders, updateOrderStatus, cancelOrder } from "../controllers/order.controller.js";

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

/**
 * @route DELETE /api/orders/:orderId
 * @description Cancel an order (buyer only, confirmed status only)
 * @access Private (Buyer)
 */
router.delete("/:orderId", authenticateUser, cancelOrder);

export default router;
