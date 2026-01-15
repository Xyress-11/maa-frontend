import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';
import MainLayout from '../components/Layout/MainLayout';

export default function EditHistoryJob() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    job_type: 'instalasi',
    nama_client: '',
    tikor_odp_jb: '',
    port_odp: '',
    redaman: '',
    field_engineer: '',
    tanggal_pekerjaan: '',
    panjang_kabel: '',
    detail_action: '',
    tipe_cut: '',
    tikor_cut: '',
    tipe_kabel: '',
    keterangan: '',
    foto_rumah: null,
    foto_pemasangan: null,
  });

  useEffect(() => {
    fetchJob();
  }, [id]);

  const fetchJob = async () => {
    try {
      const response = await api.get(`/history-jobs/${id}`);
      const job = response.data;
      setFormData({
        job_type: job.job_type,
        nama_client: job.nama_client || '',
        tikor_odp_jb: job.tikor_odp_jb || '',
        port_odp: job.port_odp || '',
        redaman: job.redaman || '',
        field_engineer: job.field_engineer_1 || '',
        tanggal_pekerjaan: job.tanggal_pekerjaan || '',
        panjang_kabel: job.panjang_kabel || '',
        detail_action: job.detail_action || '',
        tipe_cut: job.tipe_cut || '',
        tikor_cut: job.tikor_cut || '',
        tipe_kabel: job.tipe_kabel || '',
        keterangan: job.keterangan || '',
        foto_rumah: null,
        foto_pemasangan: null,
      });
    } catch (error) {
      console.error('Error fetching job:', error);
      alert('Gagal memuat data job');
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData({ ...formData, [name]: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const submitData = new FormData();
      
      submitData.append('job_type', formData.job_type);
      submitData.append('nama_client', formData.nama_client);
      submitData.append('tikor_odp_jb', formData.tikor_odp_jb);
      submitData.append('port_odp', formData.port_odp);
      if (formData.redaman) submitData.append('redaman', formData.redaman);
      submitData.append('field_engineer_1', formData.field_engineer || '');
      submitData.append('tanggal_pekerjaan', formData.tanggal_pekerjaan);
      if (formData.keterangan) submitData.append('keterangan', formData.keterangan);

      if (formData.job_type === 'instalasi') {
        if (formData.panjang_kabel) submitData.append('panjang_kabel', formData.panjang_kabel);
      } else {
        if (formData.detail_action) submitData.append('detail_action', formData.detail_action);
        if (formData.tipe_cut) submitData.append('tipe_cut', formData.tipe_cut);
        if (formData.tikor_cut) submitData.append('tikor_cut', formData.tikor_cut);
        if (formData.tipe_kabel) submitData.append('tipe_kabel', formData.tipe_kabel);
      }

      if (formData.foto_rumah) submitData.append('foto_rumah', formData.foto_rumah);
      if (formData.foto_pemasangan) submitData.append('foto_pemasangan', formData.foto_pemasangan);

      await api.put(`/history-jobs/${id}`, submitData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      navigate('/history-jobs');
    } catch (error) {
      console.error('Error updating history job:', error);
      alert(error.response?.data?.message || 'Gagal mengupdate history job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="p-4 lg:p-6 space-y-6">
        <div>
          <button
            onClick={() => navigate('/history-jobs')}
            className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-2 flex items-center gap-1 text-sm lg:text-base"
          >
            <span className="material-icons text-lg">arrow_back</span>
            <span>Kembali ke History Jobs</span>
          </button>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">
            Edit History Job
          </h1>
          <p className="text-sm lg:text-base text-gray-600 dark:text-gray-400 mt-1">
            Edit riwayat pekerjaan Field Engineer
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 lg:p-6 space-y-6">
          {/* Job Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Tipe Job <span className="text-red-500">*</span>
            </label>
            <select
              name="job_type"
              value={formData.job_type}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
              required
            >
              <option value="instalasi">Instalasi</option>
              <option value="troubleshooting">Troubleshooting</option>
            </select>
          </div>

          {/* Common Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nama Client <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="nama_client"
                value={formData.nama_client}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tikor ODP/JB <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="tikor_odp_jb"
                value={formData.tikor_odp_jb}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Port ODP <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="port_odp"
                value={formData.port_odp}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Redaman (dB)
              </label>
              <input
                type="number"
                step="0.01"
                name="redaman"
                value={formData.redaman}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Teknisi
              </label>
              <input
                type="text"
                name="field_engineer"
                value={formData.field_engineer}
                onChange={handleChange}
                placeholder="Nama Teknisi"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tanggal Pekerjaan <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="tanggal_pekerjaan"
                value={formData.tanggal_pekerjaan}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                required
              />
            </div>
          </div>

          {/* Type-specific Fields */}
          {formData.job_type === 'instalasi' ? (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Data Instalasi</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Panjang Kabel (meter)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="panjang_kabel"
                    value={formData.panjang_kabel}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Data Troubleshooting</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Detail Action
                  </label>
                  <textarea
                    name="detail_action"
                    value={formData.detail_action}
                    onChange={handleChange}
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Tipe Cut
                  </label>
                  <input
                    type="text"
                    name="tipe_cut"
                    value={formData.tipe_cut}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Tikor Cut
                  </label>
                  <input
                    type="text"
                    name="tikor_cut"
                    value={formData.tikor_cut}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Tipe Kabel
                  </label>
                  <input
                    type="text"
                    name="tipe_kabel"
                    value={formData.tipe_kabel}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Photos */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Foto</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Foto Rumah
                </label>
                <input
                  type="file"
                  name="foto_rumah"
                  accept="image/*"
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Foto Pemasangan
                </label>
                <input
                  type="file"
                  name="foto_pemasangan"
                  accept="image/*"
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Keterangan */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Keterangan
            </label>
            <textarea
              name="keterangan"
              value={formData.keterangan}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/history-jobs')}
              className="px-6 py-3 border border-gray-300 dark:border-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Batal
            </button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}
