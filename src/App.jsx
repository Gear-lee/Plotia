import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Projects from './pages/Projects'
import ProjectDashboard from './pages/ProjectDashboard'
import GeneralSettings from './pages/GeneralSettings'
import CharacterSettings from './pages/CharacterSettings'
import StoryEditor from './pages/StoryEditor'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Projects />} />
        <Route path="/project/:projectId" element={<ProjectDashboard />} />
        <Route path="/project/:projectId/general-settings" element={<GeneralSettings />} />
        <Route path="/project/:projectId/characters" element={<CharacterSettings />} />
        <Route path="/project/:projectId/editor" element={<StoryEditor />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
