import { prisma } from "./prisma";

export async function recordAuditLog(params: {
  userId?: string;
  userEmail: string;
  action: string;
  entity: string;
  entityId?: string;
  details?: string;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.userId,
        userEmail: params.userEmail,
        action: params.action,
        entity: params.entity,
        entityId: params.entityId,
        details: params.details,
      },
    });
  } catch (err) {
    console.error("Failed to record audit log:", err);
  }
}
