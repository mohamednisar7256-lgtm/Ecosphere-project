import React from 'react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import Footer from '../components/Footer'
import './AdminPanel.css'

const AdminPanel: React.FC = () => {
  const { users, approveUser, rejectUser, removeUser, currentUser } = useAuth()
  const { logs, items, carbonRecords } = useData()

  const pendingAdmins = users.filter((u) => u.role === 'admin' && !u.approved)
  const approvedUsers = users.filter((u) => u.approved)

  return (
    <div className="page-wrap admin-page">
      {/* 1. Header */}
      <section className="section-block admin-hero rise">
        <div className="container">
          <h1>Admin Panel</h1>
          <p>Signed in as {currentUser?.name} — manage users, approvals and view every content change.</p>
        </div>
      </section>

      {/* 2. Stats */}
      <section className="section-block">
        <div className="container grid-5">
          <div className="card rise"><h2>{users.length}</h2><p>Total Accounts</p></div>
          <div className="card rise"><h2>{pendingAdmins.length}</h2><p>Pending Admin Approvals</p></div>
          <div className="card rise"><h2>{items.length}</h2><p>Live Initiatives</p></div>
          <div className="card rise"><h2>{carbonRecords.length}</h2><p>Carbon Calculations</p></div>
        </div>
      </section>

      {/* 3. Pending approvals */}
      <section className="section-block alt-bg">
        <div className="container">
          <h2 className="section-title rise">Pending Admin Approvals</h2>
          {pendingAdmins.length === 0 ? (
            <p className="section-sub rise">No admin signups awaiting approval right now.</p>
          ) : (
            <div className="grid-5">
              {pendingAdmins.map((u) => (
                <div className="card approval-card rise" key={u.id}>
                  <h3>{u.name}</h3>
                  <p>{u.email}</p>
                  <div className="card-actions">
                    <button className="btn small" onClick={() => approveUser(u.id)}>Approve</button>
                    <button className="btn small danger" onClick={() => rejectUser(u.id)}>Reject</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. All accounts */}
      <section className="section-block">
        <div className="container">
          <h2 className="section-title rise">All Accounts</h2>
          <div className="card rise table-card">
            <table>
              <thead>
                <tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {approvedUsers.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td><span className={`role-pill ${u.role}`}>{u.role}</span></td>
                    <td>Active</td>
                    <td>
                      {u.id !== currentUser?.id && (
                        <button className="btn small danger" onClick={() => removeUser(u.id)}>Remove</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 5. Audit log */}
      <section className="section-block alt-bg">
        <div className="container">
          <h2 className="section-title rise">Content Change Log</h2>
          {logs.length === 0 ? (
            <p className="section-sub rise">No changes have been made yet.</p>
          ) : (
            <div className="card rise log-card">
              <ul>
                {logs.map((l) => (
                  <li key={l.id}>
                    <span className={`log-action ${l.action}`}>{l.action}</span>
                    <strong>{l.itemTitle}</strong>
                    <span>by {l.actor}</span>
                    <em>{new Date(l.timestamp).toLocaleString()}</em>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default AdminPanel
