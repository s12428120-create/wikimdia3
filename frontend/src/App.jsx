import { BrowserRouter, Routes, Route } from "react-router-dom";
import DashboardLayout from "./components/Overview/DashboardLayout";
import Overview from "./pages/Overview";
import LiveActivity from "./pages/LiveActivity";
import Analytics from "./pages/Analytics";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Overview />} />
          <Route path="/live-activity" element={<LiveActivity />} />
          <Route path="/analytics" element={<Analytics />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
