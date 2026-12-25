import { notFound } from "next/navigation";
import { AdminTitle } from "./AdminShell";
import { ResourceForm, type Options } from "./ResourceForm";
import { canEdit, requireUser } from "@/lib/auth";
import { getRecord, loadOptions } from "@/lib/resource-db";
import { getResource, type ResourceKey } from "@/lib/resources";

export async function ResourceEditor({ resource, id }: { resource: string; id?: string }) {
  const user = await requireUser();
  const config = getResource(resource);
  if (!config) notFound();
  const key = resource as ResourceKey;
  const record = id ? await getRecord(key, id) : null;
  if (id && !record) notFound();

  const sources = [...new Set(config.fields.flatMap((f) => (f.source ? [f.source] : [])))];
  const options: Options = Object.fromEntries(await Promise.all(sources.map(async (s) => [s, await loadOptions(s)] as const)));

  return (
    <>
      <AdminTitle title={`${id ? "Edit" : "New"} ${config.singular}`} />
      {/* Strip Date objects so only plain data crosses to the client component. */}
      <ResourceForm key={id ?? "new"} resource={key} record={record && JSON.parse(JSON.stringify(record))} options={options} readOnly={!canEdit(user.role)} />
    </>
  );
}
