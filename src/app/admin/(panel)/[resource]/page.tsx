import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminTitle } from "@/components/admin/AdminShell";
import { ResourceTable } from "@/components/admin/ResourceTable";
import { canEdit, requireUser } from "@/lib/auth";
import { listRecords } from "@/lib/resource-db";
import { getResource, type ResourceKey } from "@/lib/resources";

export default async function ResourceListPage({ params }: { params: Promise<{ resource: string }> }) {
  const user = await requireUser();
  const { resource } = await params;
  const config = getResource(resource);
  if (!config) notFound();
  const items = (await listRecords(resource as ResourceKey)) as (Record<string, unknown> & { id: string })[];
  const editable = canEdit(user.role);
  return (
    <>
      <AdminTitle title={config.label}>
        {editable && <Link href={`/admin/${resource}/new`} className="btn-primary">Add {config.singular}</Link>}
      </AdminTitle>
      <ResourceTable key={resource} resource={resource as ResourceKey} items={items} readOnly={!editable} />
    </>
  );
}
