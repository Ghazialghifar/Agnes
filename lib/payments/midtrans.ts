import crypto from "crypto";

const MIDTRANS_API_BASE = process.env.MIDTRANS_IS_PRODUCTION === "true"
  ? "https://api.midtrans.com"
  : "https://api.sandbox.midtrans.com";

interface MidtransTransactionResponse {
  token: string;
  redirect_url: string;
  transaction_id?: string;
  order_id: string;
  gross_amount: string;
  transaction_status?: string;
  transaction_time?: string;
  status_code: string;
  status_message?: string;
}

interface MidtransStatusResponse {
  transaction_id: string;
  order_id: string;
  gross_amount: string;
  transaction_status: "pending" | "capture" | "settlement" | "deny" | "cancel" | "expire" | "failure";
  transaction_time: string;
  status_code: string;
  payment_type: string;
  fraud_status?: "accept" | "challenge" | "deny";
}

function authHeader(): string {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) throw new Error("MIDTRANS_SERVER_KEY is not configured");
  return `Basic ${Buffer.from(serverKey + ":").toString("base64")}`;
}

function mapMidtransStatus(
  transactionStatus: string,
  fraudStatus?: string,
): "pending" | "paid" | "failed" | "expired" {
  if (transactionStatus === "settlement") return "paid";
  if (transactionStatus === "capture") {
    return fraudStatus === "accept" ? "paid" : "pending";
  }
  if (transactionStatus === "pending") return "pending";
  if (transactionStatus === "expire") return "expired";
  return "failed";
}

/**
 * Create a Snap transaction and return the redirect URL.
 * We use Snap redirect mode (no inline JS). The client is redirected to
 * Midtrans-hosted payment pages; after payment they return to our finish URL,
 * but final confirmation is handled via the webhook.
 */
export async function createMidtransTransaction(params: {
  orderId: string;
  amount: number;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  serviceName: string;
  bookingNumber: string;
}): Promise<{ redirectUrl: string; snapToken: string }> {
  const res = await fetch(`${MIDTRANS_API_BASE}/snap/v1/transactions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: authHeader(),
    },
    body: JSON.stringify({
      transaction_details: { order_id: params.orderId, gross_amount: params.amount },
      customer_details: {
        first_name: params.clientName,
        email: params.clientEmail,
        phone: params.clientPhone,
      },
      item_details: [
        {
          id: params.bookingNumber,
          price: params.amount,
          quantity: 1,
          name: params.serviceName.slice(0, 50),
        },
      ],
      callbacks: {
        finish: `${process.env.NEXT_PUBLIC_APP_URL}/booking/confirmation?order_id=${params.orderId}`,
      },
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Midtrans create transaction failed: ${res.status} ${text}`);
  }

  const data = (await res.json()) as MidtransTransactionResponse;
  return { redirectUrl: data.redirect_url, snapToken: data.token };
}

/**
 * Fetch the current status of a transaction from Midtrans (server-side).
 * Used by the confirmation page when the user returns after payment.
 */
export async function getMidtransTransactionStatus(orderId: string): Promise<{
  transactionStatus: string;
  paymentStatus: "pending" | "paid" | "failed" | "expired";
  paymentType: string | null;
  transactionId: string | null;
  paidAt: string | null;
}> {
  const res = await fetch(`${MIDTRANS_API_BASE}/v2/${orderId}/status`, {
    headers: { Accept: "application/json", Authorization: authHeader() },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Midtrans status check failed: ${res.status} ${text}`);
  }

  const data = (await res.json()) as MidtransStatusResponse;
  return {
    transactionStatus: data.transaction_status,
    paymentStatus: mapMidtransStatus(data.transaction_status, data.fraud_status),
    paymentType: data.payment_type ?? null,
    transactionId: data.transaction_id ?? null,
    paidAt: data.transaction_time ?? null,
  };
}

/**
 * Verify the authenticity of a Midtrans webhook notification.
 * Signature = SHA512(order_id + status_code + gross_amount + server_key)
 */
export function verifyMidtransSignature(params: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
}): boolean {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) return false;

  const expected = crypto
    .createHash("sha512")
    .update(params.orderId + params.statusCode + params.grossAmount + serverKey)
    .digest("hex");

  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(params.signatureKey));
}

/**
 * Maps Midtrans transaction_status + fraud_status to our payment_status enum.
 */
export { mapMidtransStatus };
