import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getCurrentUser()) redirect("/admin");
  const { next } = await searchParams;
  // Only same-site admin paths, to avoid an open redirect.
  const target = next && /^\/admin(\/[\w-]+)*$/.test(next) ? next : "/admin";
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary to-neutral-dark p-4">
      <LoginForm next={target} />
    </main>
  );
}
