"use client";

interface StatusBucket {
  bucket: string;
  count: number;
}

export function StatusCodeChart({ data }: { data: StatusBucket[] }) {
  const total = data.reduce((acc, item) => acc + item.count, 0);

  if (total === 0) {
    return (
      <div className="py-6 text-[13px] text-[#71717A]">
        No request logs yet.
      </div>
    );
  }

  const ordered = ["2xx", "4xx", "5xx"].map((key) => ({
    bucket: key,
    count: data.find((d) => d.bucket === key)?.count ?? 0,
  }));

  const barColors: Record<string, string> = {
    "2xx": "bg-[#0A0A0B]",
    "4xx": "bg-[#A1A1AA]",
    "5xx": "bg-[#DCDCD5]",
  };

  return (
    <div className="space-y-3.5">
      {/* Stacked monochrome capsule bar */}
      <div className="h-3 w-full rounded-full bg-[#F1F1EC] overflow-hidden flex gap-0.5">
        {ordered.map((item) => {
          const pct = (item.count / total) * 100;
          if (pct <= 0) return null;
          return (
            <div
              key={item.bucket}
              style={{ width: `${pct}%` }}
              className={`h-full first:rounded-l-full last:rounded-r-full ${barColors[item.bucket]}`}
            />
          );
        })}
      </div>

      {/* Compact legend rows */}
      <div className="space-y-2">
        {ordered.map((item) => {
          const pct = Math.round((item.count / total) * 100);
          return (
            <div key={item.bucket} className="flex items-center justify-between text-[13px]">
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${barColors[item.bucket]}`} />
                <span className="font-bold text-[#0A0A0B]">{item.bucket}</span>
              </div>
              <div className="flex items-center gap-2 text-[#71717A]">
                <span>{item.count.toLocaleString()}</span>
                <span className="w-9 text-right font-bold text-[#0A0A0B]">{pct}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
