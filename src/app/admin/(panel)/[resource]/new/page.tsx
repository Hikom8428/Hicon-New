import { redirect } from "next/navigation";
import { ResourceEditor } from "@/components/admin/ResourceEditor";
import { canEdit, requireUser } from "@/lib/auth";

export default async function NewRecordPage({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  if (!canEdit((await requireUser()).role)) redirect(`/admin/${resource}`);
  return <ResourceEditor resource={resource} />;
}
