import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { CompanyProvider } from "@/contexts/CompanyContext";
import { YearProvider } from "@/contexts/YearContext";
import { SidebarProvider } from "@/contexts/SidebarContext";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "Childcare Management System",
  description: "Year-based childcare management platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-manrope">
        <AuthProvider>
          <YearProvider>
            <CompanyProvider>
              <SidebarProvider>
                {children}
                <Toaster />
              </SidebarProvider>
            </CompanyProvider>
          </YearProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
