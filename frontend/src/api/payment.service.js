import api from "./api";

/**
 * What it does: Provides the frontend API helper for create order.
 * How it works: It calls the configured Axios client, returns a consistent success/data
 * or success/error object, and lets React screens handle display and navigation
 * decisions.
 */
async function createOrder(courseId) {
  if (!courseId) {
    return { success: false, error: "Valid course is required" };
  }

  try {
    const res = await api.post("/api/payments/create-order", { courseId });
    return {
      success: true,
      data: {
        ...res.data,
        orderId: res.data.orderId || res.data.id,
        keyId: res.data.keyId || res.data.key,
      },
    };
  } catch (err) {
    return { success: false, error: err.response?.data?.error || "Order creation failed" };
  }
}

/**
 * What it does: Provides the frontend API helper for verify payment.
 * How it works: It calls the configured Axios client, returns a consistent success/data
 * or success/error object, and lets React screens handle display and navigation
 * decisions.
 */
async function verifyPayment(paymentDetails) {
  if (!paymentDetails?.courseId) {
    return { success: false, error: "Valid course is required" };
  }

  try {
    const payload = {
      courseId: paymentDetails.courseId,
      razorpayOrderId: paymentDetails.razorpayOrderId || paymentDetails.orderId,
      razorpayPaymentId: paymentDetails.razorpayPaymentId || paymentDetails.paymentId,
      razorpaySignature: paymentDetails.razorpaySignature || paymentDetails.signature,
    };

    const res = await api.post("/api/payments/verify-payment", payload);
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, error: err.response?.data?.message || "Payment verification failed" };
  }
}

export const paymentService = {
  createOrder,
  verifyPayment,
};
