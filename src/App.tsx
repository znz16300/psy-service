import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import SectionPage from './pages/SectionPage'
import ContentPageView from './pages/ContentPageView'
import NotFoundPage from './pages/NotFoundPage'

// Усі розділи обслуговують два маршрути; що показати — вирішує "type" розділу в content/site.json.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path=":sectionId" element={<SectionPage />} />
        <Route path=":sectionId/:pageId" element={<ContentPageView />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
