import { useEffect, useState } from 'react'
import * as api from '../api.js'
import { useAuth } from '../auth/AuthContext.jsx'
import ItemForm from '../components/ItemForm.jsx'

const fields = [
  { name: 'firstname', label: 'First name', required: true },
  { name: 'lastname', label: 'Last name', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'phone', label: 'Phone' },
  { name: 'message', label: 'Message', type: 'textarea' },
]

// Admin inbox: read, edit and delete the messages sent from the Contact page
export default function Messages() {
  const { token } = useAuth()
  const [messages, setMessages] = useState([])
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')

  async function load() {
    try {
      setMessages(await api.list('contacts', token))
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleSave(form) {
    await api.update('contacts', editing._id, form, token)
    setEditing(null)
    load()
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this message?')) return
    try {
      await api.remove('contacts', id, token)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section>
      <h1>Messages</h1>
      {error && <p className="form-error">{error}</p>}
      {messages.length === 0 && <p className="lead">No messages yet.</p>}

      <div className="grid">
        {messages.map((m) =>
          editing?._id === m._id ? (
            <article key={m._id} className="card">
              <ItemForm
                fields={fields}
                initial={m}
                submitLabel="Save"
                onSave={handleSave}
                onCancel={() => setEditing(null)}
              />
            </article>
          ) : (
            <article key={m._id} className="card">
              <h3>{m.firstname} {m.lastname}</h3>
              <p>
                <a href={`mailto:${m.email}`}>{m.email}</a>
                {m.phone && <> · {m.phone}</>}
              </p>
              {m.message && <p>{m.message}</p>}
              <div className="admin-actions">
                <button className="btn btn-small btn-outline" onClick={() => setEditing(m)}>Edit</button>
                <button className="btn btn-small btn-danger" onClick={() => handleDelete(m._id)}>Delete</button>
              </div>
            </article>
          )
        )}
      </div>
    </section>
  )
}