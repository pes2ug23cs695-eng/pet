export async function mockCheckout(amount: number) {
  // Always succeeds (mock).
  const paymentId = `mock_${Date.now()}_${Math.random().toString(16).slice(2)}`;
  return { success: true as const, paymentId, amount };
}
