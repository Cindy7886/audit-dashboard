"use client";

import { useActionState } from "react";
import { changePasswordAction, ChangePasswordState } from "@/actions/auth-actions";

const initialState: ChangePasswordState = {};

const inputCls =
  "w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900";

export default function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState(changePasswordAction, initialState);

  return (
    <form action={formAction} className="bg-white border border-gray-200 rounded-lg p-6 space-y-4 shadow-sm">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Current password</label>
        <input name="currentPassword" type="password" required className={inputCls} />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">New password</label>
        <input name="newPassword" type="password" required minLength={6} className={inputCls} />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Confirm new password</label>
        <input name="confirmPassword" type="password" required minLength={6} className={inputCls} />
      </div>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.success && <p className="text-sm text-green-700">Password updated.</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full h-10 rounded-md bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 disabled:opacity-50"
      >
        {pending ? "Updating…" : "Update password"}
      </button>
    </form>
  );
}
