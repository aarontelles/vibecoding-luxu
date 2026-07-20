import { getAdminUsers } from "@/lib/admin";
import UserDirectoryView from "@/components/admin/UserDirectoryView";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "User Directory — LuxeEstate Admin",
  description: "Manage user access and roles for properties",
  robots: { index: false, follow: false },
};

export default async function AdminUsersPage() {
  const users = await getAdminUsers();

  return <UserDirectoryView users={users} />;
}
