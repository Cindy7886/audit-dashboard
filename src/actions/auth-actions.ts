"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifyPassword, hashPassword, createSessionToken, getCurrentUser, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/auth";

export type LoginState = { error?: string };
export type ChangePasswordState = { error?: string; success?: boolean };

export async function loginAction(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const name = String(formData.get("name") || "").trim();
  const password = String(formData.get("password") || "");

  if (!name || !password) {
    return { error: "Enter your name and password." };
  }

  const staff = await prisma.staff.findUnique({ where: { name } });
  if (!staff) {
    return { error: "Invalid name or password." };
  }

  const ok = await verifyPassword(password, staff.passwordHash);
  if (!ok) {
    return { error: "Invalid name or password." };
  }

  const token = await createSessionToken({ sub: staff.id, name: staff.name });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });

  redirect("/");
}

export async function logoutAction() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/login");
}

export async function changePasswordAction(
  _prevState: ChangePasswordState,
  formData: FormData
): Promise<ChangePasswordState> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "You must be signed in." };
  }

  const currentPassword = String(formData.get("currentPassword") || "");
  const newPassword = String(formData.get("newPassword") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");

  if (!currentPassword || !newPassword || !confirmPassword) {
    return { error: "Fill in all fields." };
  }
  if (newPassword.length < 6) {
    return { error: "New password must be at least 6 characters." };
  }
  if (newPassword !== confirmPassword) {
    return { error: "New password and confirmation do not match." };
  }

  const staff = await prisma.staff.findUnique({ where: { id: user.sub } });
  if (!staff) {
    return { error: "Account not found." };
  }

  const ok = await verifyPassword(currentPassword, staff.passwordHash);
  if (!ok) {
    return { error: "Current password is incorrect." };
  }

  const passwordHash = await hashPassword(newPassword);
  await prisma.staff.update({ where: { id: staff.id }, data: { passwordHash } });

  return { success: true };
}
