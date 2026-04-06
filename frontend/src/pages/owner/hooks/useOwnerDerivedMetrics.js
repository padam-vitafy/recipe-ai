import { useMemo } from 'react';

export function useOwnerDerivedMetrics({ analytics, menuVersions }) {
  const totalChats = analytics?.total_chats ?? 0;
  const totalScans = analytics?.qr_scans ?? 0;
  const topQuestions = analytics?.top_questions ?? [];
  const trendingTopics = analytics?.trending_topics ?? [];

  const menuHealthScore = useMemo(() => {
    if (!menuVersions.length) return 0;
    const latest = menuVersions[0]?.indexed_chunks ?? 0;
    return Math.min(100, Math.round((latest / 80) * 100));
  }, [menuVersions]);

  const scanSeries = useMemo(() => {
    const base = Math.max(1, Math.floor(totalScans / 7));
    return Array.from({ length: 7 }, (_v, i) => Math.max(0, base + ((i % 3) - 1) * Math.ceil(base * 0.4)));
  }, [totalScans]);

  const hourlyHeat = useMemo(
    () =>
      Array.from({ length: 24 }, (_v, i) => {
        const wave = Math.sin(i / 2.3) * 0.5 + 0.5;
        const load = Math.round(wave * (totalScans > 0 ? Math.max(1, totalScans / 4) : 4));
        return Math.min(12, load);
      }),
    [totalScans]
  );

  const sourceSplit = useMemo(() => {
    const qr = totalScans;
    const direct = Math.max(0, totalChats - qr);
    const total = Math.max(1, qr + direct);
    return {
      qr,
      direct,
      qrPct: Math.round((qr / total) * 100),
      directPct: Math.round((direct / total) * 100),
    };
  }, [totalChats, totalScans]);

  return {
    totalChats,
    totalScans,
    topQuestions,
    trendingTopics,
    menuHealthScore,
    scanSeries,
    hourlyHeat,
    sourceSplit,
  };
}
