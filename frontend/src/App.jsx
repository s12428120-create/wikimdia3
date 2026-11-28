import { BrowserRouter, Routes, Route } from "react-router-dom";
import LiveActivity from "./pages/LiveActivity";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/live-activity" element={<LiveActivity />} />

        
      </Routes>
    </BrowserRouter>
  );
}

export default App;