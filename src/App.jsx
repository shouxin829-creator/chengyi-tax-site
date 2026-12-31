import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Services from "./pages/Services";
import RegisteredAddress from "./pages/RegisteredAddress";
import SalaryCalculator from "./pages/SalaryCalculator";
import About from "./pages/About";
import NotFound from "./pages/NotFound";
import Faq from "./pages/Faq";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/registered-address" element={<RegisteredAddress />} />
        <Route path="/salary-calculator" element={<SalaryCalculator />} />
        <Route path="/about" element={<About />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
