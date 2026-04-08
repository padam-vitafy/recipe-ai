import { Clock3 } from 'lucide-react';

export function OwnerChatHistoryPage() {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-slate-100">Chat History</h2>
      <section className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-300">Full conversation log with source tracking</p>
          <span className="text-xs text-slate-500 inline-flex items-center gap-1"><Clock3 size={14} /> Last 30 days</span>
        </div>
        <div className="mt-4 rounded-lg border border-dashed border-slate-600 bg-slate-950 p-8 text-center">
          <p className="text-slate-300 font-medium">No persisted conversation events yet</p>
          <p className="text-xs text-slate-500 mt-2">Connect backend chat history endpoint to render full transcripts with source attribution.</p>
        </div>
      </section>
    </div>
  );
}
