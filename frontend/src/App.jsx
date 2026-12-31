
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import PatientRegister from "./pages/PatientRegister";
import PatientLogin from "./pages/PatientLogin";
import CreatePassword from "./pages/CreatePassword";
import StaffLogin from "./pages/StaffLogin";
import PatientDashboard from "./pages/PatientDashboard";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Home />} />

        <Route
          path="/patient-register"
          element={<PatientRegister />}
        />

        <Route
          path="/patient-login"
          element={<PatientLogin />}
        />

        <Route
          path="/patient-dashboard"
          element={<PatientDashboard />}
        />

        <Route
          path="/create-password"
          element={<CreatePassword />}
        />

        <Route
          path="/staff-login"
          element={<StaffLogin />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
