import React from 'react'
import { HashRouter, Routes, Route } from 'react-router-dom'
import Splash from './screens/Splash'
import Auth from './screens/Auth'
import Landing from './screens/Landing'
import Home from './screens/Home'
import Study from './screens/Study'
import Personal from './screens/Personal'
import Calendar from './screens/Calendar'
import Streaks from './screens/Streaks'
import Timer from './screens/Timer'
import NoteEditor from './screens/NoteEditor'
import Settings from './screens/Settings'
import ProtectedRoute from './components/ProtectedRoute'
import AppLayout from './components/AppLayout'

function Protected({ children }) {
  return (
    <ProtectedRoute>
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  )
}

// NoteEditor has its own full-screen layout — no AppLayout wrapper
function ProtectedFull({ children }) {
  return <ProtectedRoute>{children}</ProtectedRoute>
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/"          element={<Splash />} />
        <Route path="/landing"   element={<Landing />} />
        <Route path="/auth"      element={<Auth />} />
        <Route path="/home"      element={<Protected><Home /></Protected>} />
        <Route path="/study"     element={<Protected><Study /></Protected>} />
        <Route path="/personal"  element={<Protected><Personal /></Protected>} />
        <Route path="/calendar"  element={<Protected><Calendar /></Protected>} />
        <Route path="/streaks"   element={<Protected><Streaks /></Protected>} />
        <Route path="/timer"     element={<Protected><Timer /></Protected>} />
        <Route path="/settings"  element={<Protected><Settings /></Protected>} />
        <Route path="/note/:id"  element={<ProtectedFull><NoteEditor /></ProtectedFull>} />
      </Routes>
    </HashRouter>
  )
}
