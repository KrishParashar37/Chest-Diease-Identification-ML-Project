import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Users,
  UserPlus,
  Search,
  Filter,
  Download,
  Trash2,
  Edit2,
  Clock,
  ChevronRight,
  ShieldAlert,
  Calendar,
  FileText,
  Activity,
  UserCheck,
  X
} from 'lucide-react'
import { useStore } from '../../store/useStore'
import Badge from '../../components/common/Badge'
import Modal from '../../components/common/Modal'
import { PatientsRealtimeSuite } from '../../components/realtime/Pages1To5Suites'

export default function PatientsPage() {
  const {
    patients,
    addPatient,
    updatePatient,
    deletePatient,
    selectedPatientId,
    setSelectedPatientId,
    scans,
    addToast
  } = useStore()

  const [searchQuery, setSearchQuery] = useState('')
  const [filterRisk, setFilterRisk] = useState('all')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [patientToEdit, setPatientToEdit] = useState(null)

  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'Male',
    status: 'Inpatient',
    riskLevel: 'Moderate',
    primaryCondition: '',
    referringDoctor: 'Dr. Marcus Chen, MD',
    history: ''
  })

  const navigate = useNavigate()

  const handleOpenAddModal = () => {
    setFormData({
      name: '',
      age: 45,
      gender: 'Male',
      status: 'Inpatient',
      riskLevel: 'Moderate',
      primaryCondition: 'Suspected Respiratory Infection',
      referringDoctor: 'Dr. Marcus Chen, MD',
      history: 'Admitted with cough and shortness of breath.'
    })
    setIsAddModalOpen(true)
  }

  const handleSaveAdd = (e) => {
    e.preventDefault()
    if (!formData.name) return
    addPatient({
      ...formData,
      age: parseInt(formData.age) || 40
    })
    setIsAddModalOpen(false)
  }

  const handleOpenEdit = (patient) => {
    setPatientToEdit(patient)
    setFormData({
      name: patient.name,
      age: patient.age,
      gender: patient.gender,
      status: patient.status,
      riskLevel: patient.riskLevel,
      primaryCondition: patient.primaryCondition,
      referringDoctor: patient.referringDoctor,
      history: patient.history || ''
    })
    setIsEditModalOpen(true)
  }

  const handleSaveEdit = (e) => {
    e.preventDefault()
    if (!patientToEdit) return
    updatePatient(patientToEdit.id, {
      ...formData,
      age: parseInt(formData.age) || patientToEdit.age
    })
    setIsEditModalOpen(false)
  }

  const handleDelete = (id, name) => {
    if (window.confirm(`Are you sure you want to permanently delete patient ${name} (${id})?`)) {
      deletePatient(id)
    }
  }

  const handleExportPatients = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'ID,MRN,Name,Age,Gender,Status,RiskLevel,Condition,Doctor\n' +
      patients
        .map((p) => `${p.id},${p.mrn},"${p.name}",${p.age},${p.gender},${p.status},${p.riskLevel},"${p.primaryCondition}","${p.referringDoctor}"`)
        .join('\n')

    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `ChestAI_Patient_Directory_${new Date().toISOString().split('T')[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    addToast({ title: 'Export Complete', message: 'Patient directory exported as CSV.', type: 'success' })
  }

  const filteredPatients = patients.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.mrn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.primaryCondition.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesRisk = filterRisk === 'all' || p.riskLevel === filterRisk
    return matchesSearch && matchesRisk
  })

  const activePatient = patients.find((p) => p.id === selectedPatientId) || patients[0]
  const patientScans = scans.filter((s) => s.patientId === activePatient?.id)

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#e8f1fd] text-[#0056D2] border border-blue-200">
              Electronic Health Records (EHR)
            </span>
            <span className="text-xs text-slate-500 font-mono">HL7 / FHIR R4 Ready</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Patient Roster & Cohort Management
          </h1>
          <p className="text-xs md:text-sm text-slate-600">
            Maintain clinical patient profiles, longitudinal chest radiograph records, and risk stratification metrics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportPatients}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200 shadow-sm transition-colors"
          >
            <Download className="w-4 h-4 text-[#0056D2]" />
            <span>Export Roster (CSV)</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold text-xs shadow-clinic-btn transition-all"
          >
            <UserPlus className="w-4 h-4" />
            <span>Enroll New Patient</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-4 border border-slate-200/90 shadow-clinic-card flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="w-full sm:max-w-md relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Patient Name, ID, MRN, or Diagnosis..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#f8fafc] text-xs text-slate-800 pl-10 pr-4 py-2.5 rounded-full border border-slate-200 focus:outline-none focus:border-[#0056D2]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto text-xs">
          <span className="text-slate-600 font-bold text-xs flex items-center gap-1 shrink-0">
            <Filter className="w-3.5 h-3.5 text-[#0056D2]" /> Risk Filter:
          </span>
          {['all', 'Critical', 'High', 'Moderate', 'Low'].map((r) => (
            <button
              key={r}
              onClick={() => setFilterRisk(r)}
              className={`px-3.5 py-1.5 rounded-full font-bold transition-colors shrink-0 ${
                filterRisk === r
                  ? 'bg-[#0056D2] text-white shadow-sm'
                  : 'bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              {r === 'all' ? 'All Risks' : r}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content: Table & Patient Profile Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Patients Table */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f8fafc] text-slate-600 border-b border-slate-200 uppercase tracking-wider font-bold">
                <tr>
                  <th className="py-3 px-3">Patient ID / MRN</th>
                  <th className="py-3 px-3">Full Name</th>
                  <th className="py-3 px-3">Age / Sex</th>
                  <th className="py-3 px-3">Condition</th>
                  <th className="py-3 px-3">Risk Level</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPatients.map((patient) => {
                  const isSelected = patient.id === selectedPatientId
                  return (
                    <tr
                      key={patient.id}
                      onClick={() => setSelectedPatientId(patient.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-blue-50/70 border-l-4 border-l-[#0056D2]' : 'hover:bg-blue-50/30'
                      }`}
                    >
                      <td className="py-3.5 px-3">
                        <span className="font-mono font-bold text-[#0056D2] block">{patient.id}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{patient.mrn}</span>
                      </td>
                      <td className="py-3.5 px-3 font-bold text-slate-900">
                        {patient.name}
                        <span className="block text-[11px] text-slate-500 font-normal">{patient.status}</span>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="text-slate-800 font-semibold">{patient.age} yrs</span>
                        <span className="text-slate-500 text-[11px] block">{patient.gender}</span>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="text-slate-800 font-medium">{patient.primaryCondition}</span>
                      </td>
                      <td className="py-3.5 px-3">
                        <Badge
                          variant={
                            patient.riskLevel === 'Critical'
                              ? 'danger'
                              : patient.riskLevel === 'High'
                              ? 'warning'
                              : 'success'
                          }
                        >
                          {patient.riskLevel}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => handleOpenEdit(patient)}
                            title="Edit Patient"
                            className="p-2 rounded-lg text-slate-400 hover:text-[#0056D2] hover:bg-blue-50"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(patient.id, patient.name)}
                            title="Delete Patient"
                            className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Patient Profile & Scan History */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-5">
          {activePatient ? (
            <>
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-[#0056D2]" />
                    Patient Profile & EHR Detail
                  </h3>
                  <Badge variant="primary">{activePatient.id}</Badge>
                </div>

                <div className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200 space-y-3 text-xs">
                  <div>
                    <h4 className="text-lg font-black text-slate-900">{activePatient.name}</h4>
                    <p className="text-[#0056D2] font-mono text-[11px] font-bold">{activePatient.mrn}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 text-slate-700">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Age:</span>
                      <span className="font-bold">{activePatient.age} years old</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Gender:</span>
                      <span className="font-bold">{activePatient.gender}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Admission:</span>
                      <span className="font-bold">{activePatient.admissionDate}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Doctor:</span>
                      <span className="font-bold truncate block">{activePatient.referringDoctor}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200">
                    <span className="text-slate-400 block text-[10px] mb-1">Clinical Narrative:</span>
                    <p className="text-slate-600 text-[11px] leading-relaxed italic">
                      "{activePatient.history || 'No recorded respiratory complications.'}"
                    </p>
                  </div>
                </div>
              </div>

              {/* Linked Radiograph History */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#0056D2]" />
                    Linked Radiograph History ({patientScans.length})
                  </h4>
                  <button
                    onClick={() => navigate('/upload')}
                    className="text-[11px] text-[#0056D2] hover:underline font-bold"
                  >
                    + New Scan
                  </button>
                </div>

                <div className="space-y-2">
                  {patientScans.length > 0 ? (
                    patientScans.map((s) => (
                      <div
                        key={s.id}
                        onClick={() => navigate('/explainable-ai')}
                        className="p-3 rounded-2xl bg-[#f8fafc] border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 cursor-pointer transition-all flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-mono text-[#0056D2] font-bold block">{s.id}</span>
                          <span className="text-slate-400 text-[10px]">{s.timestamp}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-slate-900 block">{s.detectedDisease}</span>
                          <span className="font-mono text-emerald-600 font-bold text-[10px]">{(s.confidence * 100).toFixed(1)}%</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 rounded-2xl bg-[#f8fafc] text-center text-xs text-slate-400">
                      No scans performed yet for this patient.
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="text-center p-8 text-slate-400 text-xs">
              Select a patient from the table to inspect details.
            </div>
          )}
        </div>
      </div>

      {/* Add Patient Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Enroll New Patient into Cohort"
        subtitle="Automatic Medical Record Number (MRN) and PACS Directory mapping"
      >
        <form onSubmit={handleSaveAdd} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Full Legal Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Johnathan Doe"
                className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Age (Years)</label>
              <input
                type="number"
                required
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Gender</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Encounter Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
              >
                <option value="Inpatient">Inpatient</option>
                <option value="Outpatient">Outpatient</option>
                <option value="ICU">ICU</option>
                <option value="Emergency">Emergency</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Risk Stratification</label>
              <select
                value={formData.riskLevel}
                onChange={(e) => setFormData({ ...formData, riskLevel: e.target.value })}
                className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
              >
                <option value="Low">Low</option>
                <option value="Moderate">Moderate</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Preliminary Suspected Condition</label>
            <input
              type="text"
              value={formData.primaryCondition}
              onChange={(e) => setFormData({ ...formData, primaryCondition: e.target.value })}
              placeholder="e.g. Community-Acquired Pneumonia"
              className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Clinical History & Symptoms</label>
            <textarea
              rows={3}
              value={formData.history}
              onChange={(e) => setFormData({ ...formData, history: e.target.value })}
              className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl p-3 text-slate-900"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold"
            >
              Enroll Patient
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Patient Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Patient Information"
        subtitle={`Updating Record for ${patientToEdit?.name} (${patientToEdit?.id})`}
      >
        <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Full Legal Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Age (Years)</label>
              <input
                type="number"
                required
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Gender</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
              >
                <option value="Inpatient">Inpatient</option>
                <option value="Outpatient">Outpatient</option>
                <option value="ICU">ICU</option>
                <option value="Emergency">Emergency</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Risk Level</label>
              <select
                value={formData.riskLevel}
                onChange={(e) => setFormData({ ...formData, riskLevel: e.target.value })}
                className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
              >
                <option value="Low">Low</option>
                <option value="Moderate">Moderate</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Condition</label>
            <input
              type="text"
              value={formData.primaryCondition}
              onChange={(e) => setFormData({ ...formData, primaryCondition: e.target.value })}
              className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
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

      <PatientsRealtimeSuite />
    </div>
  )
}
