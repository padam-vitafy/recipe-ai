import { Navigate, Route, Routes } from 'react-router-dom';
import MenuMindUI from './pages/MenuMindUI';
import CustomerView from './pages/customer/CustomerView';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/app" replace />} />
      <Route path="/app/*" element={<MenuMindUI />} />
      <Route path="/chat" element={<CustomerView />} />
      <Route path="/chat/:restaurantId" element={<CustomerView />} />
    </Routes>
  );
}
