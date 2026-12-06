import { createServiceClient } from "@/lib/supabase/server";
import { verifyMidtransSignature, mapMidtransStatus } from "@/lib/payments/midtrans";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const supabase = createServiceClient();

  try {
    const body = await request.json();

    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      transaction_id,
      payment_type,
      fraud_status,
      transaction_time,
    } = body;

    // Verify signature
    const isValid = verifyMidtransSignature({
      orderId: order_id,
      statusCode: status_code,
      grossAmount: gross_amount,
      signatureKey: signature_key,
    });

    if (!isValid) {
      console.error("Invalid Midtrans signature for order:", order_id);
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    // Determine payment status
    const paymentStatus = mapMidtransStatus(transaction_status, fraud_status);
    const grossAmountInt = parseInt(gross_amount, 10);
    const eventKey = `midtrans:${order_id}:${transaction_status}:${transaction_id ?? "none"}`;
    const paidAt = transaction_status === "settlement" || transaction_status === "capture"
      ? transaction_time ?? new Date().toISOString()
      : null;

    // Apply payment status via RPC (idempotent)
    const { data: result, error } = await supabase.rpc("apply_payment_status", {
      p_order_id: order_id,
      p_status: paymentStatus,
      p_gross_amount: grossAmountInt,
      p_event_key: eventKey,
      p_transaction_status: transaction_status,
      p_status_code: status_code,
      p_fraud_status: fraud_status ?? null,
      p_transaction_id: transaction_id ?? null,
      p_payment_type: payment_type ?? null,
      p_paid_at: paidAt,
      p_metadata: body,
    });

    if (error) {
      console.error("Payment status RPC error:", error);
      return NextResponse.json({ error: "Failed to process" }, { status: 500 });
    }

    console.info("Webhook processed:", order_id, result);

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
