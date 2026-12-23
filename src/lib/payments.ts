/**
 * Direct Mobile Money Deposit Handler for Brigade Cœur Solidaire (Benin)
 * Supported local networks ONLY: MTN Mobile Money (01 90 63 47 71) & Celtiis Cash (01 40 14 90 74) (+ In-Kind).
 */

export type PaymentMethod = "MTN_MOMO" | "CELTIIS" | "IN_KIND";

export interface PaymentInitRequest {
  amount: number;
  currency: string;
  method: PaymentMethod;
  donorName: string;
  donorEmail?: string;
  donorPhone?: string;
  providerRef?: string;
}

export interface PaymentInitResult {
  mode: "direct_deposit";
  status: "COMPLETED" | "PENDING";
  providerRef: string;
  message: string;
}

export async function processDonationPayment(
  req: PaymentInitRequest
): Promise<PaymentInitResult> {
  if (req.method === "IN_KIND") {
    return {
      mode: "direct_deposit",
      status: "PENDING",
      providerRef: `NATURE-${Date.now().toString(36).toUpperCase()}`,
      message:
        "Votre proposition de don en nature est enregistrée. Notre Pôle Terrain vous contactera sur votre numéro pour la récupération.",
    };
  }

  const prefix = req.method === "MTN_MOMO" ? "MTN" : "CELTIIS";

  return {
    mode: "direct_deposit",
    status: "COMPLETED",
    providerRef:
      req.providerRef?.trim() || `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`,
    message: `Dépôt ${prefix} enregistré avec succès. Merci pour votre générosité !`,
  };
}
