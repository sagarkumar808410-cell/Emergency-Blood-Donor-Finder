import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { StoreProvider } from './store/StoreContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Login from './pages/Login'
import Donate from './pages/Donate'
import DonorDashboard from './pages/DonorDashboard'
import EmergencyRequest from './pages/EmergencyRequest'
import MatchingResults from './pages/MatchingResults'
import RequestDetails from './pages/RequestDetails'
import RequesterDashboard from './pages/RequesterDashboard'
import AdminDashboard from './pages/AdminDashboard'

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/donate" element={<Donate />} />
              <Route path="/donor" element={<DonorDashboard />} />
              <Route path="/request/new" element={<EmergencyRequest />} />
              <Route path="/requests/:requestId/matches" element={<MatchingResults />} />
              <Route path="/requests/:requestId" element={<RequestDetails />} />
              <Route path="/requests" element={<RequesterDashboard />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </StoreProvider>
  )
}
