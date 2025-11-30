import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { Geist, Geist_Mono } from "next/font/google";
import LiquidEtherGlobal from "@/components/liquid-ether-global";
import BeamsGlobal from "@/components/Beams_global";
import "./globals.css";


import { AuthProvider } from "@/components/auth-provider";
import { Navbar } from "@/components/navbar";
import { authOptions } from "@/lib/auth-options";
import DarkVeilGlobal from "@/components/DarkVeilGlobal";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Aurora Blog",
  description: "A collaborative blog platform built with Next.js, MongoDB, and NextAuth.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-slate-950/5 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100`}
      >
        <AuthProvider session={session}>
          <DarkVeilGlobal fullScreen zIndex={-1}/>
          <div className="flex min-h-screen flex-col">
            <Navbar session={session} />
            <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-16 pt-8 sm:px-6 lg:px-8">
              {children}
            </main>
            <footer className="border-t border-slate-200/40 bg-white/70 py-6 text-sm text-slate-500 backdrop-blur dark:border-slate-800/60 dark:bg-slate-950">
              <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 sm:flex-row">
                <span>&copy; {new Date().getFullYear()} Aurora Blog. All rights reserved.</span>
                <div className="flex items-center gap-4">
                </div>
              </div>
            </footer>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
