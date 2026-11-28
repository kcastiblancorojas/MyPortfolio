// One place for every call from React to the Express backend.
// Vite forwards /api and /auth to http://localhost:3000 (see vite.config.js).

async function request(url, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`)
  return data
}

// Auth
export const signin = (credentials) =>
  request('/auth/signin', { method: 'POST', body: credentials })
export const signout = () => request('/auth/signout')
export const signup = (user) =>
  request('/api/users', { method: 'POST', body: user })

// CRUD helpers for contacts, projects and qualifications
// resource is 'contacts', 'projects' or 'qualifications'
export const list = (resource, token) => request(`/api/${resource}`, { token })
export const create = (resource, item, token) =>
  request(`/api/${resource}`, { method: 'POST', body: item, token })
export const update = (resource, id, item, token) =>
  request(`/api/${resource}/${id}`, { method: 'PUT', body: item, token })
export const remove = (resource, id, token) =>
  request(`/api/${resource}/${id}`, { method: 'DELETE', token })