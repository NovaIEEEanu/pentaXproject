import React from 'react';
export default function UsersTable({ users = [], currentUserId, changingUserId, onRoleChange, onViewProfile, onAccountAction }) {
  return (
    <div className="table-responsive"><table className="table table-hover align-middle">
      <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Application</th><th>Actions</th></tr></thead>
      <tbody>{users.map(user => <tr key={user._id}>
        <td>{user.name}{user._id === currentUserId && <span className="badge bg-secondary ms-2">You</span>}</td>
        <td>{user.email}</td>
        <td><span className={`badge bg-${user.role === 'admin' ? 'danger' : user.role === 'organizer' ? 'info' : 'primary'}`}>{user.role}</span></td>
        <td>{!user.isActive?<span className="badge bg-danger">disabled</span>:user.role === 'organizer' ? <span className={`badge bg-${user.organizerStatus === 'rejected' ? 'danger' : user.organizerStatus === 'pending' ? 'warning' : 'success'}`}>{user.organizerStatus || 'approved'}</span> : '-'}</td><td><div className="d-flex gap-2 flex-wrap"><button className="btn btn-sm btn-outline-primary" onClick={() => onViewProfile?.(user)}>View Profile</button>
          <select
            className="form-select form-select-sm"
            style={{ maxWidth: 170 }}
            value={user.role}
            disabled={user._id === currentUserId || changingUserId === user._id}
            onChange={event => onRoleChange?.(user._id, event.target.value)}
            aria-label={`Change role for ${user.name}`}
          >
            <option value="student">Student</option>
            <option value="organizer">Organizer</option>
            <option value="admin">Admin</option>
          </select>
          {user._id!==currentUserId&&<><button className={`btn btn-sm ${user.isActive?'btn-outline-danger':'btn-outline-success'}`} onClick={()=>onAccountAction?.(user._id,user.isActive?'disableAccount':'enableAccount')}>{user.isActive?'Disable':'Enable'}</button><button className="btn btn-sm btn-danger" onClick={()=>onAccountAction?.(user._id,'deleteAccount')}>Delete</button></>}
        </div></td>
      </tr>)}</tbody>
    </table></div>
  );
}
