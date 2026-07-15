import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { logoutAction } from "@/actions/auth-actions";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Audit & Review Dashboard",
  description: "Engagement tracker",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-gray-50">
        {user && (
          <header className="border-b border-gray-200 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
              <Link href="/" className="font-semibold text-gray-900 text-sm sm:text-base">
                Audit &amp; Review Dashboard
              </Link>
              <div className="flex items-center gap-4 text-sm">
                <Link href="/insights" className="text-gray-500 hover:text-gray-900">
                  Insights
                </Link>
                <Link href="/activity" className="text-gray-500 hover:text-gray-900">
                  Activity
                </Link>
                <a href="/api/export" className="text-gray-500 hover:text-gray-900">
                  Export
                </a>
                <Link href="/import" className="text-gray-500 hover:text-gray-900">
                  Import
                </Link>
                <Link href="/account" className="text-gray-500 hover:text-gray-900">
                  Signed in as {user.name}
                </Link>
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className="text-gray-500 hover:text-gray-900 underline underline-offset-2"
                  >
                    Sign out
                  </button>
                </form>
              </div>
            </div>
          </header>
        )}
        <div className="flex-1 flex flex-col">{children}</div>
      </body>
    </html>
  );
}
