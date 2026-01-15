import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';
import MainLayout from '../components/Layout/MainLayout';

export default function HistoryJobDetail() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJob();
  }, [id]);

  const fetchJob = async () => {
    try {
      const response = await api.get(`/history-jobs/${id}`);
      const jobData = response.data;
      setJob(jobData);
    } catch (error) {
      console.error('Error fetching job:', error);
      alert('Gagal memuat data job');
    } finally {
      setLoading(false);
    }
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

  if (!job) {
    return (
      <MainLayout>
        <div className="p-4 lg:p-6">
          <p className="text-gray-500 dark:text-gray-400">Job tidak ditemukan</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-4 lg:p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Link
              to="/history-jobs"
              className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-2 flex items-center gap-1 text-sm lg:text-base"
            >
              <span className="material-icons text-lg">arrow_back</span>
              <span>Kembali ke History Jobs</span>
            </Link>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">
              Detail History Job
            </h1>
            <p className="text-sm lg:text-base text-gray-600 dark:text-gray-400 mt-1">
              {job.job_number}
            </p>
          </div>
          {(isAdmin || 
            (job.field_engineer_1 && job.field_engineer_1.includes(user?.name)) ||
            (job.field_engineer_2 && job.field_engineer_2.includes(user?.name)) ||
            (job.field_engineer_3 && job.field_engineer_3.includes(user?.name))) && (
            <Link
              to={`/history-jobs/${id}/edit`}
              className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2"
            >
              <span className="material-icons">edit</span>
              <span>Edit</span>
            </Link>
          )}
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 lg:p-6 space-y-6">
          {/* Job Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                Tipe Job
              </label>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                {job.job_type === 'instalasi' ? 'Instalasi' : 'Troubleshooting'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                Status
              </label>
              <p className="text-lg font-semibold text-gray-900 dark:text-white capitalize">
                {job.status}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                Nama Client
              </label>
              <p className="text-lg text-gray-900 dark:text-white">{job.nama_client}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                Teknisi
              </label>
              <p className="text-lg text-gray-900 dark:text-white">
                {job.field_engineer_1 && String(job.field_engineer_1).trim() !== '' ? String(job.field_engineer_1).trim() : '-'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                Tikor ODP/JB
              </label>
              <p className="text-lg text-gray-900 dark:text-white">{job.tikor_odp_jb}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                Port ODP
              </label>
              <p className="text-lg text-gray-900 dark:text-white">{job.port_odp}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                Tanggal Pekerjaan
              </label>
              <p className="text-lg text-gray-900 dark:text-white">
                {new Date(job.tanggal_pekerjaan).toLocaleDateString('id-ID')}
              </p>
            </div>
            {job.redaman && (
              <div>
                <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                  Redaman (dB)
                </label>
                <p className="text-lg text-gray-900 dark:text-white">{job.redaman}</p>
              </div>
            )}
          </div>

          {/* Type-specific fields */}
          {job.job_type === 'instalasi' ? (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Data Instalasi</h3>
              {job.panjang_kabel && (
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Panjang Kabel (meter)
                  </label>
                  <p className="text-lg text-gray-900 dark:text-white">{job.panjang_kabel}</p>
                </div>
              )}
            </div>
          ) : (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Data Troubleshooting</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {job.detail_action && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Detail Action
                    </label>
                    <p className="text-gray-900 dark:text-white">{job.detail_action}</p>
                  </div>
                )}
                {job.tipe_cut && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Tipe Cut
                    </label>
                    <p className="text-gray-900 dark:text-white">{job.tipe_cut}</p>
                  </div>
                )}
                {job.tikor_cut && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Tikor Cut
                    </label>
                    <p className="text-gray-900 dark:text-white">{job.tikor_cut}</p>
                  </div>
                )}
                {job.tipe_kabel && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Tipe Kabel
                    </label>
                    <p className="text-gray-900 dark:text-white">{job.tipe_kabel}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Photos */}
          {(job.foto_rumah || job.foto_pemasangan) && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Foto</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {job.foto_rumah && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                      Foto Rumah
                    </label>
                    <img
                      src={`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/storage/${job.foto_rumah}`}
                      alt="Foto Rumah"
                      className="w-full rounded-lg border border-gray-200 dark:border-gray-700"
                    />
                  </div>
                )}
                {job.foto_pemasangan && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                      Foto Pemasangan
                    </label>
                    <img
                      src={`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/storage/${job.foto_pemasangan}`}
                      alt="Foto Pemasangan"
                      className="w-full rounded-lg border border-gray-200 dark:border-gray-700"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Keterangan */}
          {job.keterangan && (
            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                Keterangan
              </label>
              <p className="text-gray-900 dark:text-white whitespace-pre-wrap">{job.keterangan}</p>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}

