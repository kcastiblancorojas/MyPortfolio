import { useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import logo from '../logo/logo-small.png'

const links = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Me' },
  { to: '/projects', label: 'Projects' },
  { to: '/education', label: 'Education' },
  { to: '/services', label: 'Services' },
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { user, isAdmin, signout } = useAuth()
  const navigate = useNavigate()
  const close = () => setOpen(false)

  async function handleSignout() {
    close()
    await signout()
    navigate('/')
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="logo" onClick={close}>
          <img src={logo} alt="Lorena logo" />
        </Link>

        <button
          className="menu-toggle"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          ☰
        </button>

        <nav className={`nav-links ${open ? 'open' : ''}`}>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'} onClick={close}>
              {link.label}
            </NavLink>
          ))}

          {isAdmin && (
            <NavLink to="/messages" onClick={close}>
              Messages
            </NavLink>
          )}

          {user ? (
            <>
              <span className="nav-user">
                Hi, {user.name}
                {isAdmin && <span className="badge">admin</span>}
              </span>
              <button className="nav-button" onClick={handleSignout}>
                Sign Out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/signin" onClick={close}>Sign In</NavLink>
              <NavLink to="/signup" onClick={close}>Sign Up</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}