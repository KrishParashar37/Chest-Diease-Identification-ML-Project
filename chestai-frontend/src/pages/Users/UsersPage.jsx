import React, { useState } from 'react'
import {
  Users,
  UserPlus,
  Search,
  Filter,
  Download,
  Trash2,
  Edit2,
  Shield,
  CheckCircle2,
  Lock,
  Activity,
  Award,
  Clock
} from 'lucide-react'
import { useStore } from '../../store/useStore'
import Badge from '../../components/common/Badge'
import Modal from '../../components/common/Modal'
import { UsersRealtimeSuite } from '../../components/realtime/Pages11To15Suites'

export default function UsersPage() {
  const { users, addUser, updateUser, deleteUser, addToast } = useStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false)
  const [isEditUserModalOpen, setIsEditUserModalOpen] = useState(false)
  const [userToEdit, setUserToEdit] = useState(null)

  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    role: 'Lead Radiologist',
    department: 'Thoracic Imaging',
    license: 'MD-99201'
  })

  const handleSaveAdd = (e) => {
    e.preventDefault()
    if (!userForm.name || !userForm.email) return
    addUser(userForm)
    setIsAddUserModalOpen(false)
  }

  const handleOpenEdit = (user) => {
    setUserToEdit(user)
    setUserForm({
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      license: user.license
    })
    setIsEditUserModalOpen(true)
  }

  const handleSaveEdit = (e) => {
    e.preventDefault()
    if (!userToEdit) return
    updateUser(userToEdit.id, userForm)
    setIsEditUserModalOpen(false)
  }

  const handleDeleteUser = (id, name) => {
    if (window.confirm(`Revoke all clinical access for user ${name} (${id})?`)) {
      deleteUser(id)
    }
  }

  const handleToggleStatus = (user) => {
    const nextStatus = user.status === 'Active' ? 'Suspended' : 'Active'
    updateUser(user.id, { status: nextStatus })
  }

  const handleExportRoster = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'ID,Name,Email,Role,Department,License,ScansReviewed,Status\n' +
      users
        .map((u) => `${u.id},"${u.name}",${u.email},"${u.role}","${u.department}",${u.license},${u.scansReviewed},${u.status}`)
        .join('\n')

    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `ChestAI_Clinical_Staff_${new Date().toISOString().split('T')[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    addToast({ title: 'Roster Exported', message: 'Staff credentials and roles exported as CSV.', type: 'success' })
  }

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.license.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesRole = roleFilter === 'all' || u.role.includes(roleFilter)
    return matchesSearch && matchesRole
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#e8f1fd] text-[#0056D2] border border-blue-200">
              Role-Based Access Control (RBAC)
            </span>
            <span className="text-xs text-slate-500 font-mono">Hospital Active Directory / LDAP</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Doctor, Radiologist & User Management
          </h1>
          <p className="text-xs md:text-sm text-slate-600">
            Control clinical staff permissions, review workloads, audit credential verification, and manage role privileges.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportRoster}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200 shadow-sm transition-colors"
          >
            <Download className="w-4 h-4 text-[#0056D2]" />
            <span>Export Roster (CSV)</span>
          </button>
          <button
            onClick={() => {
              setUserForm({
                name: '',
                email: '',
                role: 'Lead Radiologist',
                department: 'Thoracic Imaging',
                license: 'MD-' + Math.floor(100000 + Math.random() * 900000)
              })
              setIsAddUserModalOpen(true)
            }}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold text-xs shadow-clinic-btn transition-all"
          >
            <UserPlus className="w-4 h-4" />
            <span>Invite Medical Specialist</span>
          </button>
        </div>
      </div>

      {/* User Search & Filter Bar */}
      <div className="bg-white rounded-3xl p-4 border border-slate-200/90 shadow-clinic-card flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="w-full sm:max-w-md relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Doctor Name, Email, or Medical License..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#f8fafc] text-xs text-slate-800 pl-10 pr-4 py-2.5 rounded-full border border-slate-200 focus:outline-none focus:border-[#0056D2]"
          />
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-600 font-bold">Role:</span>
          {['all', 'Radiologist', 'Pulmonologist', 'Scientist', 'Admin'].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3.5 py-1.5 rounded-full font-bold transition-colors ${
                roleFilter === r
                  ? 'bg-[#0056D2] text-white shadow-sm'
                  : 'bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              {r === 'all' ? 'All Roles' : r}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: User Roster & Permissions Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f8fafc] text-slate-600 border-b border-slate-200 uppercase tracking-wider font-bold">
                <tr>
                  <th className="py-3 px-3">Specialist Profile</th>
                  <th className="py-3 px-3">Department</th>
                  <th className="py-3 px-3">License</th>
                  <th className="py-3 px-3">Reviewed Scans</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-2xl bg-[#0056D2] flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-sm">
                          {user.name.split(' ').map((n) => n[0]).join('').substring(0, 2)}
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 block">{user.name}</span>
                          <span className="text-[10px] text-[#0056D2] font-semibold block">{user.email}</span>
                          <span className="text-[10px] text-slate-500">{user.role}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-slate-700">{user.department}</td>
                    <td className="py-3.5 px-3 font-mono font-bold text-[#0056D2]">{user.license}</td>
                    <td className="py-3.5 px-3">
                      <span className="font-mono text-emerald-600 font-extrabold block">{user.scansReviewed.toLocaleString()}</span>
                      <span className="text-[10px] text-slate-400 font-medium">Last: {user.lastActive}</span>
                    </td>
                    <td className="py-3.5 px-3">
                      <button
                        onClick={() => handleToggleStatus(user)}
                        className={`px-3 py-1 rounded-full text-[10px] font-bold border transition-colors ${
                          user.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}
                      >
                        {user.status}
                      </button>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenEdit(user)}
                          className="p-2 rounded-lg text-slate-400 hover:text-[#0056D2] hover:bg-blue-50"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.id, user.name)}
                          className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Access permissions matrix */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#0056D2]" />
              Access Permissions Matrix (RBAC)
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            {[
              { role: 'Radiologist', read: true, analyze: true, signReports: true, trainModel: false },
              { role: 'Pulmonologist', read: true, analyze: true, signReports: true, trainModel: false },
              { role: 'AI Researcher', read: true, analyze: true, signReports: false, trainModel: true },
              { role: 'PACS Admin', read: true, analyze: true, signReports: false, trainModel: true },
            ].map((p) => (
              <div key={p.role} className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-900">{p.role}</span>
                  <Badge variant="primary" size="xs">POLICIES</Badge>
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-[11px] font-semibold">
                  <span className={p.read ? 'text-emerald-700' : 'text-slate-400'}>✓ Read Scans</span>
                  <span className={p.analyze ? 'text-emerald-700' : 'text-slate-400'}>✓ Run AI Analysis</span>
                  <span className={p.signReports ? 'text-emerald-700' : 'text-slate-400'}>
                    {p.signReports ? '✓ Sign Reports' : '✗ Sign Reports'}
                  </span>
                  <span className={p.trainModel ? 'text-[#0056D2]' : 'text-slate-400'}>
                    {p.trainModel ? '✓ Train Models' : '✗ Train Models'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add User Modal */}
      <Modal
        isOpen={isAddUserModalOpen}
        onClose={() => setIsAddUserModalOpen(false)}
        title="Invite Clinical Specialist / Radiologist"
        subtitle="Provision hospital credentials and assign clinical privileges"
      >
        <form onSubmit={handleSaveAdd} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 font-bold mb-1">Full Legal Name & Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Dr. Jennifer Vance, MD"
              value={userForm.name}
              onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
              className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Hospital Email</label>
            <input
              type="email"
              required
              placeholder="e.g. jennifer.vance@chestai.hospital.org"
              value={userForm.email}
              onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
              className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Clinical Role</label>
              <select
                value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-medium"
              >
                <option value="Lead Radiologist">Lead Radiologist</option>
                <option value="Senior Pulmonologist">Senior Pulmonologist</option>
                <option value="Emergency Radiologist">Emergency Radiologist</option>
                <option value="AI Research Scientist">AI Research Scientist</option>
                <option value="PACS Administrator">PACS Administrator</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Medical License ID</label>
              <input
                type="text"
                value={userForm.license}
                onChange={(e) => setUserForm({ ...userForm, license: e.target.value })}
                className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-[#0056D2] font-mono font-bold"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsAddUserModalOpen(false)}
              className="px-4 py-2 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold"
            >
              Issue Credentials
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit User Modal */}
      <Modal
        isOpen={isEditUserModalOpen}
        onClose={() => setIsEditUserModalOpen(false)}
        title="Edit User Assignment & Privileges"
        subtitle={`Updating Account: ${userToEdit?.name}`}
      >
        <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 font-bold mb-1">Name</label>
            <input
              type="text"
              required
              value={userForm.name}
              onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
              className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Email</label>
            <input
              type="email"
              required
              value={userForm.email}
              onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
              className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Department</label>
              <input
                type="text"
                value={userForm.department}
                onChange={(e) => setUserForm({ ...userForm, department: e.target.value })}
                className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Role</label>
              <select
                value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-medium"
              >
                <option value="Lead Radiologist">Lead Radiologist</option>
                <option value="Senior Pulmonologist">Senior Pulmonologist</option>
                <option value="Emergency Radiologist">Emergency Radiologist</option>
                <option value="AI Research Scientist">AI Research Scientist</option>
                <option value="PACS Administrator">PACS Administrator</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsEditUserModalOpen(false)}
              className="px-4 py-2 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      <UsersRealtimeSuite />
    </div>
  )
}
