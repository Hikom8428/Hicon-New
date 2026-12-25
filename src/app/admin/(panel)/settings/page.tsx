import { AdminTitle } from "@/components/admin/AdminShell";
import { canEdit, requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { SettingsForm } from "./SettingsForm";

export default async function SettingsPage() {
  const user = await requireUser();
  const { id: _id, ...settings } = await getSettings();
  return (
    <>
      <AdminTitle title="Homepage & Site Settings" />
      <SettingsForm initial={settings} readOnly={!canEdit(user.role)} />
    </>
  );
}
