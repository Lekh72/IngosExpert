import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppShell } from './AppShell'
import { InspectionDetail } from './pages/InspectionDetail/InspectionDetail'
import { InspectionsPage } from './pages/InspectionsPage/InspectionsPage'
import { SchedulePage } from './pages/SchedulePage/SchedulePage'

const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

export function App() {
  return (
    <BrowserRouter basename={basename}>
      <AppShell>
        <Routes>
          <Route path="/" element={<SchedulePage />} />
          <Route path="/inspections" element={<InspectionsPage />} />
          <Route path="/inspection/:id" element={<InspectionDetail />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  )
}
