"use client";

import "./globals.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const navItems = [
  { href: "/", label: "ホーム", icon: "🏠" },
  { href: "/setup", label: "面接準備", icon: "📋" },
  { href: "/history", label: "練習履歴", icon: "📊" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isInterview = pathname.startsWith("/interview");

  return (
    <html lang="ja">
      <body className="min-h-screen bg-[#030712]" suppressHydrationWarning>
        {isInterview ? (
          <>{children}</>
        ) : (
          <div className="flex min-h-screen">
            {/* Mobile header */}
            <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur border-b border-gray-800 px-4 py-3 flex items-center justify-between">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="text-gray-400 hover:text-white p-1"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <span className="text-lg font-bold text-cyan-400">面接マスター</span>
              <div className="w-6" />
            </div>

            {/* Sidebar overlay */}
            {sidebarOpen && (
              <div className="lg:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setSidebarOpen(false)} />
            )}

            {/* Sidebar */}
            <aside className={`
              fixed lg:static inset-y-0 left-0 z-50 w-64 bg-gray-900 border-r border-gray-800
              transform transition-transform lg:transform-none
              ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
            `}>
              <div className="p-6">
                <Link href="/" className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-xl">
                    💼
                  </div>
                  <div>
                    <h1 className="text-lg font-bold text-white">面接マスター</h1>
                    <p className="text-xs text-gray-500">Interview Prep</p>
                  </div>
                </Link>
              </div>

              <nav className="px-3 space-y-1">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`
                      flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all
                      ${pathname === item.href
                        ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                        : "text-gray-400 hover:text-white hover:bg-gray-800"
                      }
                    `}
                  >
                    <span className="text-lg">{item.icon}</span>
                    {item.label}
                  </Link>
                ))}
              </nav>

              <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-800">
                <p className="text-xs text-gray-600 text-center">
                  エンジニア転職面接対策
                </p>
              </div>
            </aside>

            {/* Main content */}
            <main className="flex-1 lg:ml-0 mt-14 lg:mt-0 min-h-screen">
              {children}
            </main>
          </div>
        )}
      </body>
    </html>
  );
}
