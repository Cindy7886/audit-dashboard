import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import ChangePasswordForm from "./change-password-form";

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="flex-1 max-w-sm w-full mx-auto px-4 sm:px-6 py-6">
      <div className="mb-4">
        <a href="/" className="text-sm text-gray-500 hover:text-gray-900">
          ← Back to dashboard
        </a>
        <h1 className="text-lg font-semibold text-gray-900 mt-1">Change password</h1>
        <p className="text-sm text-gray-500">Signed in as {user.name}</p>
      </div>
      <ChangePasswordForm />
    </div>
  );
}
