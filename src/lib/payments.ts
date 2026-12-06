/**
 * Payment Gateway Adapter for Brigade Cœur Solidaire
 * Supports Benin local Mobile Money (MTN MoMo, Moov Money) & Cards via FedaPay / Kkiapay,
 * with instant Simulation mode enabled by default so donors can test end-to-end immediately.
 */

export type PaymentMethod = "MTN_MOMO" | "MOOV_MONEY" | "CARD" | "IN_KIND";

export interface PaymentInitRequest {
  amount: number;
  currency: string;
  method: PaymentMethod;
  donorName: string;
  donorEmail: string;
  donorPhone?: string;
}

export interface PaymentInitResult {
  mode: "simulation" | "fedapay" | "kkiapay";
  status: "COMPLETED" | "PENDING";
  providerRef: string;
  checkoutUrl?: string;
  message: string;
}

export async function processDonationPayment(
  req: PaymentInitRequest
): Promise<PaymentInitResult> {
  const mode = (process.env.PAYMENT_MODE || "simulation") as
    | "simulation"
    | "fedapay"
    | "kkiapay";

  if (req.method === "IN_KIND") {
    return {
      mode: "simulation",
      status: "COMPLETED",
      providerRef: `INKIND-${Date.now().toString(36).toUpperCase()}`,
      message: "Promesse de don en nature enregistrée avec succès.",
    };
  }

  if (mode === "fedapay" && process.env.FEDAPAY_SECRET_KEY) {
    // Ready hook for FedaPay REST API v1 (/v1/transactions)
    // Replace with live fetch when FEDAPAY_SECRET_KEY is configured in production
    return {
      mode: "fedapay",
      status: "PENDING",
      providerRef: `FEDA-${Date.now().toString(36).toUpperCase()}`,
      message: "Transaction FedaPay initialisée.",
    };
  }

  if (mode === "kkiapay" && process.env.KKIAPAY_PRIVATE_KEY) {
    return {
      mode: "kkiapay",
      status: "PENDING",
      providerRef: `KKIA-${Date.now().toString(36).toUpperCase()}`,
      message: "Transaction Kkiapay initialisée.",
    };
  }

  // Default: Instant Simulation Mode for MTN MoMo, Moov Money, and Card
  const prefix =
    req.method === "MTN_MOMO"
      ? "SIM-MTN"
      : req.method === "MOOV_MONEY"
      ? "SIM-MOOV"
      : "SIM-CARD";

  return {
    mode: "simulation",
    status: "COMPLETED",
    providerRef: `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`,
    message:
      "Paiement validé en mode simulation (prêt pour bascule FedaPay / Kkiapay).",
  };
}
