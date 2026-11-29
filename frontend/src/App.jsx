import { BrowserRouter, Routes, Route } from "react-router-dom";
import LiveActivity from "./pages/LiveActivity";
import Analytics from "./pages/Analytics";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/live-activity" element={<LiveActivity />} />
        <Route path="/analytics" element={<Analytics />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;