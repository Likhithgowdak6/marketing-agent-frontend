export const loadRazorpay = (): Promise<boolean> => {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export const openRazorpayCheckout = async (
  orderData: any,
  userInfo: any,
  onSuccess: (response: any) => void
) => {
  const loaded = await loadRazorpay();
  if (!loaded) {
    alert("Razorpay failed to load. Check your internet connection.");
    return;
  }

  const options = {
    key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    amount: orderData.amount,
    currency: orderData.currency,
    name: "Marketing Agent",
    description: "Pro Plan - Unlimited Campaigns",
    order_id: orderData.order_id,
    handler: onSuccess,
    prefill: {
      name: userInfo.name,
      email: userInfo.email,
    },
    theme: {
      color: "#2563eb",
    },
  };

  const razor = new (window as any).Razorpay(options);
  razor.open();
};