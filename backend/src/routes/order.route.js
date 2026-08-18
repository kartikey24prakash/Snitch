import express from "express";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import { getOrderById, getOrderByReference, getOrders } from "../controllers/order.controller.js";

const router = express.Router();

router.get("/", authenticateUser, getOrders);
router.get("/reference/:razorpayOrderId", authenticateUser, getOrderByReference);
router.get("/:orderId", authenticateUser, getOrderById);

export default router;
