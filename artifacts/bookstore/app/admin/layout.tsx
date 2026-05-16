import { AdminSidebar } from "@/components/AdminSidebar";

export const metadata = {
  title: "Admin Dashboard — BookStore",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 overflow-auto p-8">{children}</main>
    </div>
  );
}
