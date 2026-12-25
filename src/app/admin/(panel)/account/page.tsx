import { AdminTitle } from "@/components/admin/AdminShell";
import { requireUser } from "@/lib/auth";
import { PasswordForm } from "./PasswordForm";

export default async function AccountPage() {
  const user = await requireUser();
  return (
    <>
      <AdminTitle title="My Account" />
      <p className="mb-4 text-sm text-slate-600">{user.email} · {user.role}</p>
      <PasswordForm />
    </>
  );
}
