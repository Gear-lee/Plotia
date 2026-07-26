import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getProject, deleteProject } from '../lib/projectStore'
import { getPageCount } from '../lib/pageStore'

function ProjectDashboard() {
  const navigate = useNavigate()
  const { projectId } = useParams()
  const [loading, setLoading] = useState(true)
  const [project, setProject] = useState(null)
  const [pageCount, setPageCount] = useState(0)
  const [deleting, setDeleting] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  useEffect(() => {
    init()
  }, [projectId])

  async function init() {
    const proj = await getProject(projectId)
    if (!proj) {
      alert('Project not found.')
      navigate('/')
      return
    }
    setProject(proj)

    const count = await getPageCount(projectId)
    setPageCount(count)
    setLoading(false)
  }

  async function handleConfirmDelete() {
    setDeleting(true)
    await deleteProject(projectId)
    navigate('/')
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
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/')} className="text-2xl">‹</button>
        <h1 className="text-2xl font-black truncate flex-1">{project.title}</h1>
        <button
          onClick={() => setShowDeleteModal(true)}
          className="text-red-400 text-xs font-bold border border-red-500/30 px-3 py-2 rounded-xl hover:bg-red-500/10 transition-all flex-shrink-0"
        >
          Delete
        </button>
      </div>

      <div className="bg-black/40 border border-white/10 rounded-3xl p-6 mb-4">
        <p className="text-slate-400 text-sm">Pages created</p>
        <p className="text-3xl font-black">{pageCount}</p>
      </div>

      <div className="space-y-3">
        <button
          onClick={() => navigate(`/project/${projectId}/editor?page=1`)}
          className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:opacity-90 text-white font-bold py-4 rounded-2xl transition-all text-left px-6"
        >
          📝 Story Editor
        </button>

        <button
          onClick={() => navigate(`/project/${projectId}/characters`)}
          className="w-full bg-black/40 border border-white/10 hover:bg-black/60 text-white font-bold py-4 rounded-2xl transition-all text-left px-6"
        >
          👤 Character Settings
        </button>

        <button
          onClick={() => navigate(`/project/${projectId}/general-settings`)}
          className="w-full bg-black/40 border border-white/10 hover:bg-black/60 text-white font-bold py-4 rounded-2xl transition-all text-left px-6"
        >
          ⚙️ General Settings
        </button>
      </div>

      {/* Delete confirmation modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-6">
          <div className="bg-slate-900 border border-white/10 rounded-3xl p-6 w-full max-w-sm space-y-4">
            <h2 className="text-lg font-black">Delete Project?</h2>
            <p className="text-slate-400 text-sm">
              Are you sure you want to delete <span className="text-white font-bold">"{project.title}"</span>? This action cannot be undone.
            </p>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
                className="flex-1 py-3 rounded-xl font-bold bg-white/10 text-white hover:bg-white/20 transition-all disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="flex-1 py-3 rounded-xl font-bold bg-red-600 hover:bg-red-500 text-white transition-all disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProjectDashboard
