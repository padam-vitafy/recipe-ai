import { useEffect, useState } from 'react';
import { downloadMenuPdfBlob, getMenuPdfBlob } from '../../../api/owner.api';

export function usePdfViewer(restaurantId) {
  const [pdfViewerOpen, setPdfViewerOpen] = useState(false);
  const [selectedPdfUrl, setSelectedPdfUrl] = useState(null);
  const [selectedPdfName, setSelectedPdfName] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState(null);

  useEffect(() => {
    return () => {
      if (selectedPdfUrl && selectedPdfUrl.startsWith('blob:')) {
        URL.revokeObjectURL(selectedPdfUrl);
      }
    };
  }, [selectedPdfUrl]);

  function closePdfViewer() {
    if (selectedPdfUrl && selectedPdfUrl.startsWith('blob:')) {
      URL.revokeObjectURL(selectedPdfUrl);
    }
    setPdfViewerOpen(false);
    setSelectedPdfUrl(null);
    setSelectedPdfName(null);
    setPdfError(null);
  }

  async function openPdfViewer(menu) {
    if (!restaurantId) return;
    setPdfError(null);
    setPdfLoading(true);
    setSelectedPdfName(menu.file_name);
    setPdfViewerOpen(true);

    try {
      const blob = await getMenuPdfBlob(restaurantId, menu.id);
      const blobUrl = URL.createObjectURL(blob);
      if (selectedPdfUrl && selectedPdfUrl.startsWith('blob:')) {
        URL.revokeObjectURL(selectedPdfUrl);
      }
      setSelectedPdfUrl(blobUrl);
    } catch (err) {
      setPdfError(err.message || 'Unable to load PDF');
    } finally {
      setPdfLoading(false);
    }
  }

  async function handleDownloadMenu(menu) {
    if (!restaurantId) return;
    try {
      const blob = await downloadMenuPdfBlob(restaurantId, menu.id);
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = menu.file_name || 'menu.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      window.alert(err.message || 'Download failed');
    }
  }

  return {
    pdfViewerOpen,
    selectedPdfUrl,
    selectedPdfName,
    pdfLoading,
    pdfError,
    closePdfViewer,
    openPdfViewer,
    handleDownloadMenu,
  };
}
