import { Download, X } from 'lucide-react';

export function OwnerPdfModal({
  open,
  selectedPdfName,
  selectedPdfUrl,
  pdfLoading,
  pdfError,
  onClose,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl h-5/6 rounded-2xl bg-slate-900 border border-slate-700 shadow-xl flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-700 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-100">{selectedPdfName}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 transition-colors">
            <X size={24} />
          </button>
        </div>
        <div className="flex-1 overflow-auto">
          {pdfLoading && <div className="h-full flex items-center justify-center text-slate-300">Loading PDF...</div>}
          {pdfError && !pdfLoading && (
            <div className="h-full flex items-center justify-center text-rose-300 px-6 text-center">{pdfError}</div>
          )}
          {selectedPdfUrl && !pdfLoading && !pdfError && (
            <iframe src={selectedPdfUrl} title={selectedPdfName} className="w-full h-full border-none" />
          )}
        </div>
        <div className="border-t border-slate-700 px-6 py-4 flex gap-3 justify-end bg-slate-950 rounded-b-2xl">
          <button
            onClick={() => {
              if (!selectedPdfUrl) return;
              const link = document.createElement('a');
              link.href = selectedPdfUrl;
              link.download = selectedPdfName || 'menu.pdf';
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 text-slate-950 rounded-lg font-semibold hover:bg-emerald-400 transition-colors"
          >
            <Download size={16} /> Download
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 border border-slate-700 text-slate-200 rounded-lg font-medium hover:bg-slate-800 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
