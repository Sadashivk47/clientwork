import React, { useState, useEffect } from 'react';
import { User, Role } from '../types';
import { fetchUsersApi, inviteStaffApi } from '../lib/api';
import { useAuth } from '../hooks/useAuth';
import { StatusBadge } from '../components/shared/StatusBadge';
import { FormField } from '../components/shared/FormField';

export const StaffManagementPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [filterRole, setFilterRole] = useState<'ALL' | 'ADMIN' | 'STAFF'>('ALL');
  const [isInviteOpen, setIsInviteOpen] = useState<boolean>(false);

  // Invite Form State
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<Role>('STAFF');
  const [inviting, setInviting] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    async function loadUsers() {
      try {
        const data = await fetchUsersApi();
        if (isMounted) setUsers(data);
      } catch (err) {
        console.error(err);
      }
    }
    loadUsers();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName || !inviteEmail) {
      alert('Please provide name and email.');
      return;
    }

    setInviting(true);
    try {
      const newUser = await inviteStaffApi({
        name: inviteName,
        email: inviteEmail,
        role: inviteRole,
      });
      setUsers((prev) => [newUser, ...prev]);
      alert('Staff invitation sent successfully!');
      setIsInviteOpen(false);
      setInviteName('');
      setInviteEmail('');
    } catch (err: any) {
      alert(err.message || 'Failed to send invitation');
    } finally {
      setInviting(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    if (filterRole === 'ADMIN') return u.role === 'ADMIN';
    if (filterRole === 'STAFF') return u.role === 'STAFF';
    return true;
  });

  const adminCount = users.filter((u) => u.role === 'ADMIN').length;
  const staffCount = users.filter((u) => u.role === 'STAFF').length;

  return (
    <div className="pt-20 pb-32 px-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-on-surface tracking-tight">Staff Management</h2>
          <p className="text-sm text-on-surface-variant mt-1">
            Manage administrative roles and warehouse staff permissions.
          </p>
        </div>

        <button
          onClick={() => {
            if (!isAdmin) {
              alert('Only ADMIN role can invite staff.');
              return;
            }
            setIsInviteOpen(true);
          }}
          className="bg-primary text-on-primary px-5 py-2.5 rounded-lg font-bold text-xs flex items-center gap-2 shadow-sm hover:bg-primary-container active:scale-95 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Invite Staff</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-4 border-b border-surface-variant">
        <button
          onClick={() => setFilterRole('ALL')}
          className={`px-4 py-2 border-b-2 font-semibold text-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
            filterRole === 'ALL'
              ? 'border-primary text-primary'
              : 'border-transparent text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span>All Accounts</span>
          <span className="px-1.5 py-0.5 bg-surface-container-high rounded-full text-[10px] text-on-surface">
            {users.length}
          </span>
        </button>

        <button
          onClick={() => setFilterRole('ADMIN')}
          className={`px-4 py-2 border-b-2 font-semibold text-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
            filterRole === 'ADMIN'
              ? 'border-primary text-primary'
              : 'border-transparent text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span>Admins</span>
          <span className="px-1.5 py-0.5 bg-surface-container-high rounded-full text-[10px] text-on-surface">
            {adminCount}
          </span>
        </button>

        <button
          onClick={() => setFilterRole('STAFF')}
          className={`px-4 py-2 border-b-2 font-semibold text-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
            filterRole === 'STAFF'
              ? 'border-primary text-primary'
              : 'border-transparent text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span>Warehouse</span>
          <span className="px-1.5 py-0.5 bg-surface-container-high rounded-full text-[10px] text-on-surface">
            {staffCount}
          </span>
        </button>
      </div>

      {/* Staff Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUsers.map((member) => (
          <div
            key={member.id}
            className="bg-surface border border-surface-variant rounded-xl p-5 hover:shadow-md transition-shadow group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-lg bg-surface-container-high flex items-center justify-center overflow-hidden border border-outline-variant">
                  <img
                    src={
                      member.avatarUrl ||
                      'https://lh3.googleusercontent.com/aida-public/AB6AXuBmojC0dJMhonMe00K58pzFqlW4dzw0qLnzTLU6ZgkDrpAaMXBT5mk4N7DZNTgwS44JWpjawOAVtR6tjgNJVTLnJR7_tki8w93A6QFsZY63rdoFJB11HDNV130NmPZjUyCo1vNNjbzvOuctsgYeU-sXE_eV8m0TGCgqeLVe_0PlGd04ffHSkwezyB8TXi2Z2piqDFxXlJROYyqz95_UX8iPlRUnnNoeqN-BtRCn4ES92y14jXj03EfOig'
                    }
                    alt={member.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <StatusBadge type={member.role} />
              </div>

              <h3 className="text-lg font-bold text-on-surface">{member.name}</h3>
              <p className="text-xs text-on-surface-variant font-medium mb-4">{member.email}</p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-surface-variant text-xs">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-secondary">Last Active</span>
                <span className="font-semibold text-on-surface">{member.lastActive || '2 mins ago'}</span>
              </div>
              <button
                onClick={() => alert(`Managing permissions for ${member.name}`)}
                className="text-primary hover:underline font-bold cursor-pointer"
              >
                {member.role === 'ADMIN' ? 'Edit Profile' : 'Manage Access'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Invite Staff Modal */}
      {isInviteOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface w-full max-w-md rounded-xl shadow-2xl border border-outline-variant overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-5 border-b border-surface-variant flex justify-between items-center">
              <h3 className="text-lg font-bold text-on-surface">Invite New Staff</h3>
              <button
                onClick={() => setIsInviteOpen(false)}
                className="text-on-surface-variant hover:bg-surface-container-high rounded-full p-1 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleInviteSubmit} className="p-5 space-y-4">
              <FormField label="Full Name" required>
                <input
                  type="text"
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  placeholder="e.g. Alex Rivera"
                  className="w-full h-11 px-3.5 border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm"
                  required
                />
              </FormField>

              <FormField label="Email Address" required>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="alex.rivera@company.com"
                  className="w-full h-11 px-3.5 border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm"
                  required
                />
              </FormField>

              <FormField label="Account Role">
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as Role)}
                  className="w-full h-11 px-3.5 border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm cursor-pointer"
                >
                  <option value="STAFF">Warehouse Staff</option>
                  <option value="ADMIN">Administrator</option>
                </select>
              </FormField>

              <div className="space-y-2 pt-2">
                <label className="text-xs font-bold text-on-surface-variant">Warehouse Permissions</label>
                <div className="grid grid-cols-2 gap-2">
                  {['Inventory', 'Loans', 'Reporting', 'Staff Mgmt'].map((perm, idx) => (
                    <label
                      key={perm}
                      className="flex items-center gap-2 cursor-pointer p-2 border border-outline-variant rounded-lg hover:bg-surface-container-low transition-colors text-xs font-semibold"
                    >
                      <input
                        type="checkbox"
                        defaultChecked={idx < 2}
                        className="rounded border-outline-variant text-primary focus:ring-primary"
                      />
                      <span>{perm}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsInviteOpen(false)}
                  className="flex-1 py-2.5 rounded-lg border border-outline-variant font-bold text-xs hover:bg-surface-container-low text-on-surface cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={inviting}
                  className="flex-1 py-2.5 rounded-lg bg-primary text-on-primary font-bold text-xs shadow-sm hover:bg-primary-container cursor-pointer disabled:opacity-50"
                >
                  {inviting ? 'Inviting...' : 'Send Invitation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
