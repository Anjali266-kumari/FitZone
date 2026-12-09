import {
  createOrder,
  verifyPayment,
  recordFailure,
} from '../services/paymentService';

export function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.getElementById('razorpay-checkout-js');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.id = 'razorpay-checkout-js';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function startRazorpayCheckout({
  planId,
  navigate,
  onStart,
  onError,
  onFinally,
}) {
  if (onStart) onStart();
  try {
    const orderResponse = await createOrder(planId);
    const orderData = orderResponse?.data;
    if (!orderData?.orderId || !orderData?.keyId) {
      throw new Error('Invalid payment order response from server.');
    }

    const loaded = await loadRazorpayScript();
    if (!loaded || !window.Razorpay) {
      throw new Error('Unable to load Razorpay Checkout SDK. Please check your connection.');
    }

    const options = {
      key: orderData.keyId,
      amount: orderData.amountInPaise,
      currency: orderData.currency || 'INR',
      name: 'FitZone',
      description: `${orderData.plan.name} (${orderData.plan.durationDays} Days)`,
      order_id: orderData.orderId,
      prefill: orderData.userPrefill,
      theme: {
        color: '#B7F34A',
      },
      modal: {
        ondismiss: async () => {
          try {
            await recordFailure({
              razorpay_order_id: orderData.orderId,
              reason: 'Checkout modal dismissed by user.',
            });
          } catch {
            // ignore logging error
          }
          if (onFinally) onFinally();
          navigate('/payment-failed', {
            state: {
              plan: orderData.plan,
              reason: 'Checkout was cancelled before payment completion.',
            },
          });
        },
      },
      handler: async (response) => {
        try {
          const verified = await verifyPayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
          if (onFinally) onFinally();
          navigate('/payment-success', {
            state: {
              payment: verified?.data?.payment,
              membership: verified?.data?.membership,
              plan: orderData.plan,
            },
          });
        } catch (verifyErr) {
          if (onFinally) onFinally();
          navigate('/payment-failed', {
            state: {
              plan: orderData.plan,
              reason:
                verifyErr?.response?.data?.message ||
                'Payment verification failed on server.',
            },
          });
        }
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', async (failResp) => {
      const reason =
        failResp?.error?.description ||
        failResp?.error?.reason ||
        'Payment failed at bank or gateway.';
      try {
        await recordFailure({
          razorpay_order_id: orderData.orderId,
          reason,
        });
      } catch {
        // ignore logging error
      }
      if (onFinally) onFinally();
      navigate('/payment-failed', {
        state: { plan: orderData.plan, reason },
      });
    });

    rzp.open();
  } catch (err) {
    if (onFinally) onFinally();
    const message =
      err?.response?.data?.message ||
      err?.message ||
      'Unable to initiate payment checkout.';
    if (onError) onError(message);
  }
}
