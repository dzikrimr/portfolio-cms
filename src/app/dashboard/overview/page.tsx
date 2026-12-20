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
      label: "Total page views",
      value: summary.totalViews.toLocaleString(),
      inverted: false,
    },
    {
      label: "Unique visitors",
      value: summary.uniqueVisitors.toLocaleString(),
      inverted: true,
    },
    {
      label: "Avg. session",
      value: formatDuration(summary.avgDurationMs),
      inverted: false,
    },
    {
      label: "Avg. latency",
      value: `${Math.round(summary.avgLoadMs)}ms`,
      inverted: false,
    },
  ];

  return (
    <div className="bg-[#F7F7F4] text-[#0A0A0B] flex-1 py-7 px-5 sm:px-10">
      <div className="max-w-[1120px] mx-auto space-y-6">
        {/* Editorial Page Title */}
        <h1
          style={{ fontFamily: "var(--font-display)" }}
          className="text-[36px] sm:text-[42px] leading-none text-[#0A0A0B]"
        >
          Site overview
        </h1>

        {/* 4 Indicator Cards (FigCraft rounded-[28px] style with 1 inverted black highlight card) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              className={`px-6 py-5 rounded-[28px] border transition-colors ${
                kpi.inverted
                  ? "bg-[#0A0A0B] text-white border-transparent shadow-[0_14px_36px_rgba(0,0,0,0.14)]"
                  : "bg-white text-[#0A0A0B] border-black/8"
              }`}
            >
              <span
                className={`block text-[13px] ${
                  kpi.inverted ? "text-white/65" : "text-[#71717A]"
                }`}
              >
                {kpi.label}
              </span>
              <div
                style={{ fontFamily: "var(--font-display)" }}
                className="text-[34px] sm:text-[38px] leading-none mt-3.5"
              >
                {kpi.value}
              </div>
            </div>
          ))}
        </div>

        {/* Main 12-Col Bento Grid with generous breathing room */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 7 cols: Daily traffic + Request health & Top paths */}
          <div className="lg:col-span-7 space-y-5">
            <div className="p-6 rounded-[30px] bg-white border border-black/8">
              <h2
                style={{ fontFamily: "var(--font-display)" }}
                className="text-[24px] leading-tight text-[#0A0A0B]"
              >
                Daily traffic
              </h2>
              <div className="mt-2">
                <DailyViewsChart data={summary.dailyViews} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="p-6 rounded-[28px] bg-white border border-black/8">
                <h2
                  style={{ fontFamily: "var(--font-display)" }}
                  className="text-[21px] leading-tight text-[#0A0A0B] mb-4"
                >
                  Request health
                </h2>
                <StatusCodeChart data={summary.statusBuckets} />
              </div>

              <div className="p-6 rounded-[28px] bg-white border border-black/8">
                <h2
                  style={{ fontFamily: "var(--font-display)" }}
                  className="text-[21px] leading-tight text-[#0A0A0B] mb-3.5"
                >
                  Top paths
                </h2>
                <div className="space-y-2">
                  {summary.topPaths.length === 0 ? (
                    <p className="text-[13px] text-[#71717A]">No path data yet.</p>
                  ) : (
                    summary.topPaths.map((p) => (
                      <div
                        key={p.path}
                        className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-2xl bg-[#F4F4F0] text-[13px]"
                      >
                        <span className="text-[#0A0A0B] truncate">{p.path}</span>
                        <span className="font-bold text-[#0A0A0B] shrink-0">
                          {p.count.toLocaleString()}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right 5 cols: Recent messages (FigCraft soft rounded cards inside white shell) */}
          <div className="lg:col-span-5 p-6 rounded-[30px] bg-white border border-black/8">
            <div className="flex items-baseline justify-between gap-2 mb-4">
              <h2
                style={{ fontFamily: "var(--font-display)" }}
                className="text-[24px] leading-tight text-[#0A0A0B]"
              >
                Recent messages
              </h2>
              <span className="text-[12px] text-[#71717A]">
                {summary.recentContacts.length} total
              </span>
            </div>

            {summary.recentContacts.length === 0 ? (
              <div className="py-12 text-center text-[13px] text-[#71717A]">
                No messages received yet.
              </div>
            ) : (
              <div className="space-y-3 max-h-[455px] overflow-y-auto pr-1">
                {summary.recentContacts.map((msg) => (
                  <div
                    key={msg.id}
                    className="p-4 rounded-[20px] bg-[#F4F4F0] hover:bg-[#ECECE6] transition-colors"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[13.5px] font-bold text-[#0A0A0B] truncate">
                        {msg.name}
                      </span>
                      <span className="text-[11px] text-[#71717A] shrink-0">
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
                      className="text-[12px] text-[#71717A] hover:text-[#0A0A0B] block truncate mt-0.5"
                    >
                      {msg.email}
                    </a>
                    <p className="mt-2 text-[13px] leading-relaxed text-[#3F3F46] line-clamp-3">
                      {msg.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
