import { BottomNav } from "@/components/layout/BottomNav";
import { VaultGuard } from "@/components/layout/VaultGuard";

export default function VaultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <VaultGuard>
      <div className="flex flex-col min-h-screen">
        <main className="flex-1 pb-20">{children}</main>
        <BottomNav />
      </div>
    </VaultGuard>
  );
}
