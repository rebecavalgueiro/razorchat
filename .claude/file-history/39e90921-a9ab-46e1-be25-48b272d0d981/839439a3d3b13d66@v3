import { Routes, Route } from 'react-router-dom'
import Sidebar from './components/Layout/Sidebar.jsx'
import Dashboard   from './pages/Dashboard.jsx'
import Connections from './pages/Connections.jsx'
import Business    from './pages/Business.jsx'
import Rules       from './pages/Rules.jsx'
import Blast       from './pages/Blast.jsx'
import History     from './pages/History.jsx'
import CRM         from './pages/CRM.jsx'
import Metrics     from './pages/Metrics.jsx'
import FollowUps   from './pages/FollowUps.jsx'

export default function App() {
  return (
    <div className="flex min-h-screen bg-bg">
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/"           element={<Dashboard />} />
            <Route path="/connections" element={<Connections />} />
            <Route path="/business"   element={<Business />} />
            <Route path="/rules"      element={<Rules />} />
            <Route path="/blast"      element={<Blast />} />
            <Route path="/history"    element={<History />} />
            <Route path="/crm"        element={<CRM />} />
            <Route path="/metrics"    element={<Metrics />} />
            <Route path="/followups"  element={<FollowUps />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}
