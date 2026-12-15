import AdminSidebar from "../../components/admin/layout/AdminSidebar";
import AdminHeader from "../../components/admin/layout/AdminHeader";
import { requireRole } from "../../lib/auth";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }) {
	try {
        await requireRole("admin", "staff");
    } catch (error) {
        if (error.statusCode === 401) {
            redirect("/login");
        }

        if (error.statusCode === 403) {
            redirect("/");
        }

        throw error;
    }

	return (
		<div className="min-h-screen bg-[#fff8ef]">
			<AdminSidebar />
			<div className="lg:pl-64">
				<AdminHeader />
				<main className="p-4 sm:p-6 lg:p-8">
					{children}
				</main>
			</div>
		</div>
	);
}