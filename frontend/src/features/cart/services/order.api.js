import axios from "axios";

const orderApiInstance = axios.create({
    baseURL: "/api/orders",
    withCredentials: true,
});

export const getOrders = async () => {
    const response = await orderApiInstance.get("/");
    return response.data;
};

export const cancelOrderApi = async (orderId) => {
    const response = await orderApiInstance.delete(`/${orderId}`);
    return response.data;
};

export const getOrderById = async (orderId) => {
    const response = await orderApiInstance.get(`/${orderId}`);
    return response.data;
};

export const getOrderByReference = async (razorpayOrderId) => {
    const response = await orderApiInstance.get(`/reference/${razorpayOrderId}`);
    return response.data;
};
