import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useRestaurantPortal } from '../../hooks/useRestaurantPortal';
import { OWNER_NAV_ITEMS } from './constants';
import { OwnerShell } from './components/OwnerShell';
import { OwnerPdfModal } from './components/OwnerPdfModal';
import {
  OwnerAnalyticsPage,
  OwnerChatHistoryPage,
  OwnerDashboardPage,
  OwnerInsightsPage,
  OwnerMenuManagerPage,
  OwnerQRCodesPage,
} from './components/owner-pages';
import { useOwnerDerivedMetrics } from './hooks/useOwnerDerivedMetrics';
import { usePdfViewer } from './hooks/usePdfViewer';

export default function OwnerView({ onLogout }) {
  const [menuUploaded, setMenuUploaded] = useState(false);
  const [restaurantName, setRestaurantName] = useState('My Restaurant');
  const [accentColor, setAccentColor] = useState('#16a34a');
  const [newRestaurantName, setNewRestaurantName] = useState('');
  const [newRestaurantColor, setNewRestaurantColor] = useState('#16a34a');
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const validPageKeys = new Set(OWNER_NAV_ITEMS.map((item) => item.key));
  const matchedPage = location.pathname.match(/^\/app\/owner\/([^/]+)\/?$/)?.[1] || null;
  const activePage = matchedPage && validPageKeys.has(matchedPage) ? matchedPage : 'dashboard';

  useEffect(() => {
    const onOwnerRoot = location.pathname === '/app' || location.pathname === '/app/' || location.pathname === '/app/owner' || location.pathname === '/app/owner/';
    const invalidOwnerPage = location.pathname.startsWith('/app/owner/') && !validPageKeys.has(matchedPage || '');
    if (onOwnerRoot || invalidOwnerPage) {
      navigate('/app/owner/dashboard', { replace: true });
    }
  }, [location.pathname, matchedPage, navigate, validPageKeys]);

  const handleChangePage = (page) => {
    navigate(`/app/owner/${page}`);
  };

  const {
    restaurantId,
    setRestaurantId,
    ownerRestaurants,
    restaurant,
    analytics,
    menuVersions,
    limits,
    qrCode,
    uploading,
    error,
    uploadMenu,
    createRestaurant,
    deleteRestaurant,
    updateRestaurant,
    removeMenuVersion,
  } = useRestaurantPortal();

  const {
    totalChats,
    totalScans,
    topQuestions,
    trendingTopics,
    menuHealthScore,
    scanSeries,
    hourlyHeat,
    sourceSplit,
  } = useOwnerDerivedMetrics({ analytics, menuVersions });

  const {
    pdfViewerOpen,
    selectedPdfUrl,
    selectedPdfName,
    pdfLoading,
    pdfError,
    closePdfViewer,
    openPdfViewer,
    handleDownloadMenu,
  } = usePdfViewer(restaurant?.id);

  useEffect(() => {
    if (!restaurant) {
      setMenuUploaded(false);
      return;
    }
    setRestaurantName(restaurant.name);
    setAccentColor(restaurant.accent_color);
    setMenuUploaded(Boolean(menuVersions?.length));
  }, [restaurant, menuVersions]);

  const limitsEnabled = limits?.limits_enabled ?? false;
  const restaurantCount = limits?.restaurant_count ?? ownerRestaurants.length;
  const maxRestaurants = limits?.max_restaurants ?? null;
  const maxMenuVersions = limits?.max_menu_versions ?? null;
  const restaurantLimitReached =
    limitsEnabled && maxRestaurants !== null && restaurantCount >= maxRestaurants;
  const menuLimitReached =
    limitsEnabled && maxMenuVersions !== null && menuVersions.length >= maxMenuVersions;

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || menuLimitReached) return;

    const result = await uploadMenu(file, restaurantName, accentColor);
    if (result.success) setMenuUploaded(true);
  };

  const handleCreateRestaurant = async () => {
    if (!newRestaurantName.trim() || restaurantLimitReached) return;

    const result = await createRestaurant(newRestaurantName.trim(), newRestaurantColor);
    if (result.success) {
      setNewRestaurantName('');
      setNewRestaurantColor('#16a34a');
      setRestaurantName(result.restaurant.name);
      setAccentColor(result.restaurant.accent_color);
      setMenuUploaded(false);
    }
  };

  const handleDeleteRestaurant = async () => {
    if (!restaurantId) return;
    const confirmed = window.confirm('Delete this restaurant and its menu history?');
    if (!confirmed) return;

    const result = await deleteRestaurant(restaurantId);
    if (result.success) setMenuUploaded(false);
  };

  const handleNameBlur = async () => {
    if (!menuUploaded) return;
    await updateRestaurant(restaurantName, accentColor);
  };

  const handleColorChange = async (e) => {
    const newColor = e.target.value;
    setAccentColor(newColor);
    if (!menuUploaded) return;
    await updateRestaurant(restaurantName, newColor);
  };

  const restaurantLabel = restaurant?.name || 'No restaurant selected';

  let page = null;
  if (activePage === 'dashboard') {
    page = (
      <OwnerDashboardPage
        limitsEnabled={limitsEnabled}
        restaurantCount={restaurantCount}
        maxRestaurants={maxRestaurants}
        menuVersions={menuVersions}
        maxMenuVersions={maxMenuVersions}
        restaurant={restaurant}
        totalChats={totalChats}
        totalScans={totalScans}
        menuHealthScore={menuHealthScore}
        topQuestions={topQuestions}
        scanSeries={scanSeries}
        qrCode={qrCode}
      />
    );
  } else if (activePage === 'insights') {
    page = <OwnerInsightsPage topQuestions={topQuestions} trendingTopics={trendingTopics} />;
  } else if (activePage === 'menu') {
    page = (
      <OwnerMenuManagerPage
        error={error}
        uploading={uploading}
        restaurantName={restaurantName}
        setRestaurantName={setRestaurantName}
        handleNameBlur={handleNameBlur}
        accentColor={accentColor}
        handleColorChange={handleColorChange}
        newRestaurantName={newRestaurantName}
        setNewRestaurantName={setNewRestaurantName}
        newRestaurantColor={newRestaurantColor}
        setNewRestaurantColor={setNewRestaurantColor}
        handleCreateRestaurant={handleCreateRestaurant}
        restaurantLimitReached={restaurantLimitReached}
        fileInputRef={fileInputRef}
        handleUpload={handleUpload}
        menuLimitReached={menuLimitReached}
        menuVersions={menuVersions}
        openPdfViewer={openPdfViewer}
        handleDownloadMenu={handleDownloadMenu}
        removeMenuVersion={removeMenuVersion}
      />
    );
  } else if (activePage === 'qr') {
    page = <OwnerQRCodesPage qrCode={qrCode} restaurantName={restaurantName} hourlyHeat={hourlyHeat} menuUploaded={menuUploaded} />;
  } else if (activePage === 'history') {
    page = <OwnerChatHistoryPage />;
  } else {
    page = <OwnerAnalyticsPage sourceSplit={sourceSplit} totalChats={totalChats} totalScans={totalScans} />;
  }

  return (
    <>
      <OwnerShell
        navItems={OWNER_NAV_ITEMS}
        activePage={activePage}
        onChangePage={handleChangePage}
        restaurantLabel={restaurantLabel}
        ownerRestaurants={ownerRestaurants}
        menuUploaded={menuUploaded}
        restaurantId={restaurantId}
        onRestaurantChange={setRestaurantId}
        onDeleteRestaurant={handleDeleteRestaurant}
        onLogout={onLogout}
      >
        {page}
      </OwnerShell>

      <OwnerPdfModal
        open={pdfViewerOpen}
        selectedPdfName={selectedPdfName}
        selectedPdfUrl={selectedPdfUrl}
        pdfLoading={pdfLoading}
        pdfError={pdfError}
        onClose={closePdfViewer}
      />
    </>
  );
}
