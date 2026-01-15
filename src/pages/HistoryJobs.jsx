import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';
import MainLayout from '../components/Layout/MainLayout';
import { shortenCode } from '../utils/formatters';

export default function HistoryJobs() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    job_type: '',
    status: '',
    search: '',
    tanggal_dari: '',
    tanggal_sampai: '',
  });

  useEffect(() => {
    fetchJobs();
  }, [filters]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.job_type) params.append('job_type', filters.job_type);
      if (filters.status) params.append('status', filters.status);
      if (filters.search) params.append('search', filters.search);
      if (filters.tanggal_dari) params.append('tanggal_dari', filters.tanggal_dari);
      if (filters.tanggal_sampai) params.append('tanggal_sampai', filters.tanggal_sampai);

      const response = await api.get(`/history-jobs?${params.toString()}`);
      
      // Handle paginated response
      let jobsData;
      if (response.data.data) {
        // Paginated response
        jobsData = response.data.data;
      } else if (Array.isArray(response.data)) {
        // Direct array response
        jobsData = response.data;
      } else {
        jobsData = [];
      }
      
      setJobs(jobsData);
    } catch (error) {
      console.error('Error fetching history jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus history job ini?')) {
      return;
    }

    try {
      await api.delete(`/history-jobs/${id}`);
      fetchJobs();
    } catch (error) {
      console.error('Error deleting history job:', error);
      alert(error.response?.data?.message || 'Gagal menghapus history job');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-4 lg:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">
              History Job FE
            </h1>
            <p className="text-sm lg:text-base text-gray-600 dark:text-gray-400 mt-1">
              Riwayat pekerjaan Field Engineer
            </p>
          </div>
          <Link
            to="/history-jobs/new"
            className="bg-primary-600 text-white px-4 py-2.5 rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center gap-2 text-sm lg:text-base"
          >
            <span className="material-icons text-lg">add</span>
            <span>Tambah History Job</span>
          </Link>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tipe Job
              </label>
              <select
                value={filters.job_type}
                onChange={(e) => handleFilterChange('job_type', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              >
                <option value="">Semua Tipe</option>
                <option value="instalasi">Instalasi</option>
                <option value="troubleshooting">Troubleshooting</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Status
              </label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              >
                <option value="">Semua Status</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tanggal Dari
              </label>
              <input
                type="date"
                value={filters.tanggal_dari}
                onChange={(e) => handleFilterChange('tanggal_dari', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tanggal Sampai
              </label>
              <input
                type="date"
                value={filters.tanggal_sampai}
                onChange={(e) => handleFilterChange('tanggal_sampai', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Search
              </label>
              <input
                type="text"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                placeholder="Cari job..."
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              />
            </div>
          </div>
          <div className="mt-4">
            <button
              onClick={() => setFilters({ job_type: '', status: '', search: '', tanggal_dari: '', tanggal_sampai: '' })}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        </div>

        {/* Jobs List - Mobile Card View */}
        <div className="lg:hidden space-y-4">
          {jobs.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8 text-center text-gray-500 dark:text-gray-400">
              Tidak ada history job ditemukan
            </div>
          ) : (
            jobs.map((job) => {
              const engineerDisplay = job.field_engineer_1 && String(job.field_engineer_1).trim() !== '' ? String(job.field_engineer_1).trim() : '-';
              
              return (
              <div key={job.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 border border-gray-100 dark:border-gray-700">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-1 rounded text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                        {job.job_type === 'instalasi' ? 'Instalasi' : 'Troubleshooting'}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 font-mono" title={job.job_number}>
                        {shortenCode(job.job_number)}
                      </span>
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-white truncate">{job.nama_client}</h3>
                  </div>
                  <StatusBadge status={job.status} />
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-2">
                    <span className="material-icons text-gray-400 text-lg mt-0.5">person</span>
                    <div className="flex-1 text-gray-600 dark:text-gray-400 text-sm">
                      {engineerDisplay}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="material-icons text-gray-400 text-lg">calendar_today</span>
                    <span className="text-gray-600 dark:text-gray-400">
                      {formatDate(job.tanggal_pekerjaan)}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="material-icons text-gray-400 text-lg mt-0.5">location_on</span>
                    <span className="text-gray-600 dark:text-gray-400">{job.tikor_odp_jb}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="material-icons text-gray-400 text-lg">settings</span>
                    <span className="text-gray-600 dark:text-gray-400">Port: {job.port_odp}</span>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Link
                    to={`/history-jobs/${job.id}`}
                    className="flex-1 bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center gap-2 text-sm"
                  >
                    <span className="material-icons text-lg">visibility</span>
                    <span>View</span>
                  </Link>
                  {isAdmin && (
                    <>
                      <button
                        onClick={() => navigate(`/history-jobs/${job.id}/edit`)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-1 text-sm"
                      >
                        <span className="material-icons text-lg">edit</span>
                      </button>
                      <button
                        onClick={() => handleDelete(job.id)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-1 text-sm"
                      >
                        <span className="material-icons text-lg">delete</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
              );
            })
          )}
        </div>

        {/* Jobs List - Desktop Table View */}
        <div className="hidden lg:block bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-yellow-50 dark:bg-gray-700">
                <tr>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white text-sm">Job Number</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white text-sm">Tipe</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white text-sm">Nama Client</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white text-sm">Tikor ODP/JB</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white text-sm">Port ODP</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white text-sm">Teknisi</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white text-sm">Tanggal</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white text-sm">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white text-sm sticky right-0 bg-yellow-50 dark:bg-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-8 text-gray-500 dark:text-gray-400">
                      Tidak ada history job ditemukan
                    </td>
                  </tr>
                ) : (
                  jobs.map((job) => (
                    <tr key={job.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="py-3 px-4 text-sm text-gray-700 dark:text-gray-300 font-mono" title={job.job_number}>
                        {shortenCode(job.job_number)}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        <span className="px-2 py-1 rounded text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                          {job.job_type === 'instalasi' ? 'Instalasi' : 'Troubleshooting'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700 dark:text-gray-300">{job.nama_client}</td>
                      <td className="py-3 px-4 text-sm text-gray-700 dark:text-gray-300">{job.tikor_odp_jb}</td>
                      <td className="py-3 px-4 text-sm text-gray-700 dark:text-gray-300">{job.port_odp}</td>
                      <td className="py-3 px-4 text-sm text-gray-700 dark:text-gray-300">
                        {job.field_engineer_1 && String(job.field_engineer_1).trim() !== '' ? String(job.field_engineer_1).trim() : '-'}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700 dark:text-gray-300">
                        {formatDate(job.tanggal_pekerjaan)}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        <StatusBadge status={job.status} />
                      </td>
                      <td className="py-3 px-4 sticky right-0 bg-white dark:bg-gray-800">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/history-jobs/${job.id}`}
                            className="text-primary-600 hover:text-primary-700 flex items-center gap-1"
                            title="View"
                          >
                            <span className="material-icons text-sm">visibility</span>
                          </Link>
                          {isAdmin && (
                            <>
                              <button
                                onClick={() => navigate(`/history-jobs/${job.id}/edit`)}
                                className="text-blue-600 hover:text-blue-700 flex items-center gap-1"
                                title="Edit"
                              >
                                <span className="material-icons text-sm">edit</span>
                              </button>
                              <button
                                onClick={() => handleDelete(job.id)}
                                className="text-red-600 hover:text-red-700 flex items-center gap-1"
                                title="Delete"
                              >
                                <span className="material-icons text-sm">delete</span>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

function StatusBadge({ status }) {
  const statusConfig = {
    completed: { label: 'Completed', color: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' },
    pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300' },
    cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' },
  };

  const config = statusConfig[status] || statusConfig.completed;

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${config.color}`}>
      {config.label}
    </span>
  );
}

