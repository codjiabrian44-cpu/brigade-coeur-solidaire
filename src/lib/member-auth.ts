import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const MEMBER_COOKIE = "bcs_member_session";

export interface MemberSession {
  memberId: string;
  email: string;
  fullName: string;
  memberType: string;
}

function getSecret() {
  const secret = process.env.AUTH_SECRET || "bcs-dev-secret-change-in-production-2026-solidarite";
  return new TextEncoder().encode(secret);
}

export async function createMemberToken(payload: MemberSession): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getSecret());
}

export async function getCurrentMember(): Promise<MemberSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(MEMBER_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (!payload.memberId || !payload.email) return null;
    return {
      memberId: String(payload.memberId),
      email: String(payload.email),
      fullName: String(payload.fullName || ""),
      memberType: String(payload.memberType || "VOLUNTEER"),
    };
  } catch {
    return null;
  }
}
