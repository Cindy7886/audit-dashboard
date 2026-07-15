import LoginForm from "./login-form";

export default function LoginPage() {
  return (
    <div className="flex-1 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-xl font-semibold text-gray-900 mb-1">Audit &amp; Review Dashboard</h1>
        <p className="text-sm text-gray-500 mb-6">Sign in to view engagements</p>
        <LoginForm />
      </div>
    </div>
  );
}
