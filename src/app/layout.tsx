import "./globals.css";
import type { Metadata } from "next";
import { TRPCProvider } from "@/trpc/client";

export const metadata: Metadata = { title: "Task Manager" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <TRPCProvider>{children}</TRPCProvider>
      </body>
    </html>
  );
}
