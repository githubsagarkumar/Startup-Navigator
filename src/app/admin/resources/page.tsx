import { ResourcesManager } from "@/components/admin/resources-manager";
import { getResources } from "@/lib/content";

export default async function AdminResourcesPage() {
  const resources = await getResources();
  return <ResourcesManager initial={resources} />;
}
