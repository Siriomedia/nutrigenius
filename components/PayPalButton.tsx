import React, { useEffect, useRef, useState } from "react";
import { Loader2, CreditCard } from "lucide-react";

interface PayPalButtonProps {
  amount: string;
  currency: string;
  intent: string;
  onSuccess: (orderId: string) => void;
  onError: (error: any) => void;
  onCancel: () => void;
  disabled?: boolean;
}

const API_BASE = '';

export default function PayPalButton({
  amount,
  currency,
  intent,
  onSuccess,
  onError,
  onCancel,
  disabled = false,
}: PayPalButtonProps) {
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const paypalSessionRef = useRef<any>(null);
  const initRef = useRef(false);

  const createOrder = async () => {
    const orderPayload = {
      amount: amount,
      currency: currency,
      intent: intent,
    };
    const response = await fetch(`${API_BASE}/api/paypal/order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderPayload),
    });
    const output = await response.json();
    return { orderId: output.id };
  };

  const captureOrder = async (orderId: string) => {
    const response = await fetch(`${API_BASE}/api/paypal/order/${orderId}/capture`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });
    const data = await response.json();
    return data;
  };

  const handleApprove = async (data: any) => {
    console.log("PayPal onApprove", data);
    try {
      const orderData = await captureOrder(data.orderId);
      console.log("PayPal Capture result", orderData);
      setProcessing(false);
      if (orderData.status === 'COMPLETED') {
        onSuccess(data.orderId);
      } else {
        onError(new Error('Payment not completed'));
      }
    } catch (err) {
      setProcessing(false);
      onError(err);
    }
  };

  const handleCancel = async (data: any) => {
    console.log("PayPal onCancel", data);
    setProcessing(false);
    onCancel();
  };

  const handleError = async (data: any) => {
    console.log("PayPal onError", data);
    setProcessing(false);
    onError(data);
  };

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    const loadPayPalSDK = async () => {
      try {
        if (!(window as any).paypal) {
          const script = document.createElement("script");
          script.src = "https://www.sandbox.paypal.com/web-sdk/v6/core";
          script.async = true;
          script.onload = () => initPayPal();
          script.onerror = () => {
            setError("Impossibile caricare PayPal");
            setLoading(false);
          };
          document.body.appendChild(script);
        } else {
          await initPayPal();
        }
      } catch (e) {
        console.error("Failed to load PayPal SDK", e);
        setError("Errore nel caricamento di PayPal");
        setLoading(false);
      }
    };

    const initPayPal = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/paypal/setup`);
        const data = await response.json();
        const clientToken = data.clientToken;

        if (!clientToken) {
          throw new Error("No client token received");
        }

        const sdkInstance = await (window as any).paypal.createInstance({
          clientToken,
          components: ["paypal-payments"],
        });

        const paypalCheckout = sdkInstance.createPayPalOneTimePaymentSession({
          onApprove: handleApprove,
          onCancel: handleCancel,
          onError: handleError,
        });

        paypalSessionRef.current = paypalCheckout;
        setLoading(false);
      } catch (e) {
        console.error("PayPal init error:", e);
        setError("Errore nella configurazione di PayPal");
        setLoading(false);
      }
    };

    loadPayPalSDK();
  }, []);

  const handleClick = async () => {
    if (disabled || !paypalSessionRef.current || processing) return;
    
    setProcessing(true);
    try {
      const checkoutOptionsPromise = createOrder();
      await paypalSessionRef.current.start(
        { paymentFlow: "auto" },
        checkoutOptionsPromise,
      );
    } catch (e) {
      console.error("PayPal start error:", e);
      setProcessing(false);
      onError(e);
    }
  };

  if (error) {
    return (
      <div className="text-center text-red-500 py-4">
        {error}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-4">
        <Loader2 className="animate-spin text-indigo-600" size={24} />
        <span className="ml-2 text-slate-600">Caricamento PayPal...</span>
      </div>
    );
  }

  return (
    <button
      onClick={handleClick}
      disabled={disabled || processing}
      className={`w-full py-3 px-4 rounded-xl font-semibold text-white transition-all flex items-center justify-center gap-2 ${
        disabled || processing
          ? 'bg-gray-400 cursor-not-allowed'
          : 'bg-[#0070ba] hover:bg-[#003087] cursor-pointer'
      }`}
    >
      {processing ? (
        <>
          <Loader2 className="animate-spin" size={20} />
          Elaborazione...
        </>
      ) : (
        <>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
            <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944 3.72a.77.77 0 0 1 .757-.645h7.285c2.355 0 4.145.587 5.205 1.7.95 1 1.377 2.408 1.27 4.188-.12 2.02-.696 3.656-1.712 4.865-1.018 1.21-2.518 2.018-4.459 2.4l.116-.033a.64.64 0 0 1 .754.662l-.92 5.458a.64.64 0 0 1-.633.54l-4.054.002a.64.64 0 0 1-.631-.54l-.846-4.988zm6.768-14.012H9.63a.52.52 0 0 0-.514.44l-.607 3.802a.52.52 0 0 0 .514.6h1.915c1.658 0 2.879-.354 3.553-1.028.596-.596.901-1.44.901-2.5 0-.758-.285-1.314-.856-1.314z"/>
          </svg>
          Paga con PayPal
        </>
      )}
    </button>
  );
}
