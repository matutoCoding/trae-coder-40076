import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import Dashboard from '@/pages/Dashboard';
import Purchase from '@/pages/Purchase';
import Inspection from '@/pages/Inspection';
import Grinding from '@/pages/Grinding';
import Repair from '@/pages/Repair';
import Tread from '@/pages/Tread';
import Vulcanization from '@/pages/Vulcanization';
import FinalInspection from '@/pages/FinalInspection';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="purchase" element={<Purchase />} />
          <Route path="inspection" element={<Inspection />} />
          <Route path="grinding" element={<Grinding />} />
          <Route path="repair" element={<Repair />} />
          <Route path="tread" element={<Tread />} />
          <Route path="vulcanization" element={<Vulcanization />} />
          <Route path="final-inspection" element={<FinalInspection />} />
        </Route>
      </Routes>
    </Router>
  );
}
