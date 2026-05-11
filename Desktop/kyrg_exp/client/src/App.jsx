import { Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout.jsx";
import { Home } from "./pages/Home.jsx";
import { Tours } from "./pages/Tours.jsx";
import { TourDetail } from "./pages/TourDetail.jsx";
import { Destinations } from "./pages/Destinations.jsx";
import { DestinationTours } from "./pages/DestinationTours.jsx";
import { About } from "./pages/About.jsx";
import { Contact } from "./pages/Contact.jsx";
import { NewsList } from "./pages/NewsList.jsx";
import { NewsDetail } from "./pages/NewsDetail.jsx";
import { AdminPage } from "./pages/admin/AdminPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="tours" element={<Tours />} />
        <Route path="tours/:slug" element={<TourDetail />} />
        <Route path="destinations" element={<Destinations />} />
        <Route path="destinations/:slug" element={<DestinationTours />} />
        <Route path="about" element={<About />} />
        <Route path="news" element={<NewsList />} />
        <Route path="news/:slug" element={<NewsDetail />} />
        <Route path="contact" element={<Contact />} />
      </Route>
    </Routes>
  );
}
