import { Mail, Clock, Eye, Users, Zap } from "lucide-react";
import { getAnalyticsSummary } from "@/app/dashboard/analytics";
import { DailyViewsChart } from "@/app/dashboard/DailyViewsChart";
import { StatusCodeChart } from "@/app/dashboard/StatusCodeChart";

export const dynamic = "force-dynamic";

function formatDuration(ms: number): string {
  if (!ms || Number.isNaN(ms)) return "0s";
  const secs = Math.round(ms / 1000);
  if (secs < 60) return `${secs}s`;
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  return `${mins}m ${rem}s`;
}

export default async function OverviewPage() {
  const summary = await getAnalyticsSummary();

  const kpis = [
    {
      label: "Unique Visitors",
      value: summary.uniqueVisitors.toLocaleString(),
      icon: Users,
    },
    {
      label: "Total Page Views",
      value: summary.totalViews.toLocaleString(),
      icon: Eye,
    },
    {
      label: "Avg. Session",
      value: formatDuration(summary.avgDurationMs),
      icon: Clock,
    },
    {
      label: "Avg. Latency",
      value: `${Math.round(summary.avgLoadMs)}ms`,
      icon: Zap,
    },
  ];

  return (
    <div className="bg-[#F7F7F4] text-[#0A0A0B] flex-1 lg:h-[calc(100vh-56px)] lg:overflow-hidden flex flex-col px-5 sm:px-8 py-5 gap-4">
      {/* 4 Compact KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 shrink-0">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="px-5 py-4 rounded-2xl bg-white border border-black/8 flex items-center justify-between gap-3"
            >
              <div>
                <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#71717A]">
                  {kpi.label}
                </span>
                <div
                  style={{ fontFamily: "var(--font-display)" }}
                  className="text-[28px] leading-none text-[#0A0A0B] mt-1.5"
                >
                  {kpi.value}
                </div>
              </div>
              <div className="w-10 h-10 rounded-full bg-[#F4F4F0] text-[#0A0A0B] flex items-center justify-center shrink-0">
                <Icon size={16} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Single-Viewport Main Grid (No outer page scroll on desktop) */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left 7 cols: Traffic Chart + Request Health & Top Paths */}
        <div className="lg:col-span-7 flex flex-col gap-4 min-h-0">
          <div className="flex-1 min-h-0 p-5 rounded-2xl bg-white border border-black/8 flex flex-col">
            <div className="flex items-baseline justify-between mb-2 shrink-0">
              <h2 className="text-[14px] font-semibold text-[#0A0A0B]">14-Day Traffic</h2>
              <span className="text-[11px] text-[#71717A]">Daily page views</span>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              <DailyViewsChart data={summary.dailyViews} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 shrink-0">
            <div className="p-4 rounded-2xl bg-white border border-black/8">
              <h2 className="text-[13px] font-semibold text-[#0A0A0B] mb-2">Request Health</h2>
              <StatusCodeChart data={summary.statusBuckets} />
            </div>

            <div className="p-4 rounded-2xl bg-white border border-black/8 flex flex-col">
              <h2 className="text-[13px] font-semibold text-[#0A0A0B] mb-2.5">Top Paths</h2>
              <div className="space-y-1.5 flex-1 overflow-y-auto">
                {summary.topPaths.length === 0 ? (
                  <p className="text-[12px] text-[#71717A]">No path data yet.</p>
                ) : (
                  summary.topPaths.map((p) => (
                    <div
                      key={p.path}
                      className="flex items-center justify-between text-[12px] py-1 border-b border-black/5 last:border-0"
                    >
                      <span className="font-mono text-[#0A0A0B] truncate pr-3">{p.path}</span>
                      <span className="text-[#71717A] shrink-0">{p.count}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right 5 cols: Contact Inbox (internal scroll only) */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-black/8 flex flex-col min-h-0 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-black/8 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <Mail size={15} className="text-[#71717A]" />
              <h2 className="text-[14px] font-semibold text-[#0A0A0B]">
                Contact Inbox ({summary.recentContacts.length})
              </h2>
            </div>
            <span className="text-[11px] text-[#71717A]">Latest 10</span>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-black/6">
            {summary.recentContacts.length === 0 ? (
              <div className="p-8 text-center text-[13px] text-[#71717A]">
                No messages received yet.
              </div>
            ) : (
              summary.recentContacts.map((msg) => (
                <div key={msg.id} className="px-5 py-3.5 hover:bg-[#F7F7F4] transition-colors">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[13px] font-semibold text-[#0A0A0B] truncate">
                      {msg.name}
                    </span>
                    <span className="text-[10.5px] font-mono text-[#71717A] shrink-0">
                      {msg.createdAt
                        ? new Date(msg.createdAt).toLocaleDateString("id-ID", {
                            day: "2-digit",
                            month: "short",
                          })
                        : ""}
                    </span>
                  </div>
                  <a
                    href={`mailto:${msg.email}`}
                    className="text-[11.5px] font-mono text-[#71717A] hover:text-[#0A0A0B] underline underline-offset-2 block truncate"
                  >
                    {msg.email}
                  </a>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#52525B] line-clamp-3">
                    {msg.message}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
