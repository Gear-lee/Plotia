import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAllProjects, createProject } from '../lib/projectStore'

function Projects() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [projects, setProjects] = useState([])
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    loadProjects()
  }, [])

  async function loadProjects() {
    setLoading(true)
    const all = await getAllProjects()
    setProjects(all)
    setLoading(false)
  }

  async function handleCreateProject() {
    setCreating(true)
    const project = await createProject()
    setCreating(false)
    navigate(`/project/${project.id}`)
  }

  if (loading) {
    return (
      <div className="bg-[#0b071e] text-white min-h-screen flex items-center justify-center">
        <p className="text-slate-400">Loading...</p>
      </div>
    )
  }

  return (
    <div className="bg-[#0b071e] text-white min-h-screen p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-black">Portio Studio</h1>
        <button
          onClick={handleCreateProject}
          disabled={creating}
          className="bg-gradient-to-r from-pink-600 to-purple-600 hover:opacity-90 text-white font-bold px-5 py-3 rounded-2xl transition-all disabled:opacity-50"
        >
          {creating ? 'Creating...' : '+ New Project'}
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="bg-black/40 border border-white/10 rounded-3xl p-8 text-center">
          <p className="text-slate-400 mb-2">You haven't created any project yet.</p>
          <p className="text-slate-500 text-sm">Click "+ New Project" to start building your visual novel.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((project) => (
            <div
              key={project.id}
              onClick={() => navigate(`/project/${project.id}`)}
              className="bg-black/40 border border-white/10 rounded-2xl p-5 cursor-pointer hover:bg-black/60 transition-all"
            >
              <h2 className="font-bold text-lg">{project.title}</h2>
              <p className="text-slate-500 text-xs mt-1">
                Last updated: {new Date(project.updated_at).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Projects
