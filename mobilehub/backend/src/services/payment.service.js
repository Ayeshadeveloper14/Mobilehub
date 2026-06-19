// Payment service mock simulation
export const processPayment = async (amount, method) => {
  console.log(`Processing payment of $${amount} via ${method}`);
  return {
    success: true,
    transactionId: "TXN-" + Math.random().toString(36).substr(2, 9).toUpperCase(),
    status: "paid",
    paidAt: new Date().toISOString()
  };
};

export default {
  processPayment
};
