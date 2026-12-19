import { StudioTopBar } from "@/components/StudioTopBar";
import { StudioControlsProvider } from "@/components/studio/StudioControlsContext";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const liveUrl = process.env.PORTFOLIO_URL || "https://dzikrimr.site";

  return (
    <StudioControlsProvider>
      <div className="min-h-screen flex flex-col bg-[#F7F7F4] text-[#0A0A0B]">
        <StudioTopBar liveUrl={liveUrl} />
        <main className="flex-1 flex flex-col min-h-0">{children}</main>
      </div>
    </StudioControlsProvider>
  );
}
