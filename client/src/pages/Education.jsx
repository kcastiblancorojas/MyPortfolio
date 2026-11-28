import { useEffect, useState } from 'react'
import * as api from '../api.js'
import { useAuth } from '../auth/AuthContext.jsx'
import ItemForm from '../components/ItemForm.jsx'

const fields = [
  { name: 'title', label: 'Program / qualification', required: true },
  { name: 'institution', label: 'Institution', required: true },
  { name: 'completion', label: 'Completion date', type: 'date' },
  { name: 'description', label: 'Description', type: 'textarea' },
]

function formatDate(value) {
  if (!value) return 'In progress'
  return new Date(value).toLocaleDateString('en-CA', { year: 'numeric', month: 'long', timeZone: 'UTC' })
}

export default function Education() {
  const { token, isAdmin } = useAuth()
  const [items, setItems] = useState([])
  const [editing, setEditing] = useState(null) // null, 'new', or the item being edited
  const [error, setError] = useState('')

  async function load() {
    try {
      setItems(await api.list('qualifications'))
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleSave(form) {
    if (editing === 'new') await api.create('qualifications', form, token)
    else await api.update('qualifications', editing._id, form, token)
    setEditing(null)
    load()
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this education entry?')) return
    try {
      await api.remove('qualifications', id, token)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section>
      <div className="page-header">
        <h1>Education</h1>
        {isAdmin && editing === null && (
          <button className="btn" onClick={() => setEditing('new')}>+ Add education</button>
        )}
      </div>

      {error && <p className="form-error">{error}</p>}

      {editing === 'new' && (
        <div className="card admin-panel">
          <h3>New education</h3>
          <ItemForm fields={fields} submitLabel="Add" onSave={handleSave} onCancel={() => setEditing(null)} />
        </div>
      )}

      {items.length === 0 && <p className="lead">No education entries yet.</p>}

      <ol className="timeline">
        {items.map((e) => (
          <li key={e._id}>
            {editing?._id === e._id ? (
              <ItemForm
                fields={fields}
                initial={e}
                submitLabel="Save"
                onSave={handleSave}
                onCancel={() => setEditing(null)}
              />
            ) : (
              <>
                <span className="period">{formatDate(e.completion)}</span>
                <h3>{e.title}</h3>
                {e.institution && <p className="institution">{e.institution}</p>}
                {e.description && <p>{e.description}</p>}
                {isAdmin && (
                  <div className="admin-actions">
                    <button className="btn btn-small btn-outline" onClick={() => setEditing(e)}>Edit</button>
                    <button className="btn btn-small btn-danger" onClick={() => handleDelete(e._id)}>Delete</button>
                  </div>
                )}
              </>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}