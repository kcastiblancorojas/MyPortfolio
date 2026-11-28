import { useEffect, useState } from 'react'
import * as api from '../api.js'
import { useAuth } from '../auth/AuthContext.jsx'
import ItemForm from '../components/ItemForm.jsx'

const fields = [
  { name: 'title', label: 'Title', required: true },
  { name: 'description', label: 'Description', type: 'textarea', required: true },
  { name: 'link', label: 'Link (live site or GitHub)', type: 'url' },
  { name: 'completion', label: 'Completion date', type: 'date' },
]

export default function Projects() {
  const { token, isAdmin } = useAuth()
  const [projects, setProjects] = useState([])
  const [editing, setEditing] = useState(null) // null, 'new', or the project being edited
  const [error, setError] = useState('')

  async function load() {
    try {
      setProjects(await api.list('projects'))
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleSave(form) {
    if (editing === 'new') await api.create('projects', form, token)
    else await api.update('projects', editing._id, form, token)
    setEditing(null)
    load()
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this project?')) return
    try {
      await api.remove('projects', id, token)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section>
      <div className="page-header">
        <h1>Projects</h1>
        {isAdmin && editing === null && (
          <button className="btn" onClick={() => setEditing('new')}>+ Add project</button>
        )}
      </div>

      {error && <p className="form-error">{error}</p>}

      {editing === 'new' && (
        <div className="card admin-panel">
          <h3>New project</h3>
          <ItemForm fields={fields} submitLabel="Add" onSave={handleSave} onCancel={() => setEditing(null)} />
        </div>
      )}

      {projects.length === 0 && <p className="lead">No projects yet.</p>}

      <div className="grid">
        {projects.map((p) => (
          <article key={p._id} className="card">
            {editing?._id === p._id ? (
              <ItemForm
                fields={fields}
                initial={p}
                submitLabel="Save"
                onSave={handleSave}
                onCancel={() => setEditing(null)}
              />
            ) : (
              <>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
                {p.link && (
                  <a href={p.link} className="card-link" target="_blank" rel="noreferrer">
                    View project →
                  </a>
                )}
                {isAdmin && (
                  <div className="admin-actions">
                    <button className="btn btn-small btn-outline" onClick={() => setEditing(p)}>Edit</button>
                    <button className="btn btn-small btn-danger" onClick={() => handleDelete(p._id)}>Delete</button>
                  </div>
                )}
              </>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}