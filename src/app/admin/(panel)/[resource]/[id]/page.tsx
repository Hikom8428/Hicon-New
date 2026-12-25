import { ResourceEditor } from "@/components/admin/ResourceEditor";

export default async function EditRecordPage({ params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await params;
  return <ResourceEditor resource={resource} id={id} />;
}
