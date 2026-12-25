import { redirect } from "next/navigation";
import { AdminTitle } from "@/components/admin/AdminShell";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { UsersManager } from "./UsersManager";

export default async function UsersPage() {
  const me = await requireUser();
  if (me.role !== "ADMIN") redirect("/admin");
  const users = await db.adminUser.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, name: true, email: true, role: true, active: true } });
  return (
    <>
      <AdminTitle title="Users" />
      <UsersManager users={users} meId={me.id} />
    </>
  );
}
