import type { Metadata } from "next";
import { TopBar, BottomNav } from "@/components/layout";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Dashboard",
  description:
    "Dashboard pribadi GasKarir untuk melihat progres CV, interview, assessment, lowongan, dan lamaran.",
  path: "/dashboard",
  noIndex: true,
});

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        background: "#ffffff",
      }}
    >
      <TopBar />
      <main
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          width: "100%",
        }}
      >
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
