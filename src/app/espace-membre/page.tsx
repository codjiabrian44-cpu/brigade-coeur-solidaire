import { redirect } from "next/navigation";

export default function MemberRedirectPage() {
  // Public users and donors do not need to log in; redirect directly to Donate.
  redirect("/faire-un-don");
}
