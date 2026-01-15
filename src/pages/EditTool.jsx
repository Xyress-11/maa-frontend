import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';
import MainLayout from '../components/Layout/MainLayout';

export default function EditTool() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [formData, setFormData] = useState({
    nama_tool: '',
    kategori: '',
    merek_tipe: '',
    nomor_seri: '',
    kondisi: 'baik',
    status_kepemilikan: 'milik_perusahaan',
    field_engineer_name: '',
    tanggal_terima: '',
    tanggal_kalibrasi_terakhir: '',
    tanggal_maintenance_terakhir: '',
    catatan_keterangan: '',
    foto_tool: null,
  });

  useEffect(() => {
    fetchTool();
  }, [id]);

  const fetchTool = async () => {
    try {
      const response = await api.get(`/tools/${id}`);
      const tool = response.data;
      
      // Parse date fields - handle both ISO string and date-only formats
      const parseDate = (dateStr) => {
        if (!dateStr) return '';
        if (dateStr.includes('T')) return dateStr.split('T')[0];
        return dateStr;
      };

      setFormData((prev) => ({
        ...prev,
        nama_tool: tool.nama_tool || prev.nama_tool,
        // Use kategori if available, fallback to jenis_tool for backward compatibility
        kategori: tool.kategori || prev.kategori,
        merek_tipe: tool.merek_tipe || prev.merek_tipe,
        nomor_seri: tool.nomor_seri || prev.nomor_seri,
        kondisi: tool.kondisi || prev.kondisi,
        status_kepemilikan: tool.status_kepemilikan || prev.status_kepemilikan,
        field_engineer_name: tool.field_engineer_name || tool.field_engineer?.name || tool.current_assignment?.field_engineer?.name || prev.field_engineer_name,
        tanggal_terima: parseDate(tool.tanggal_terima) || prev.tanggal_terima,
        tanggal_kalibrasi_terakhir: parseDate(tool.tanggal_kalibrasi_terakhir) || prev.tanggal_kalibrasi_terakhir,
        tanggal_maintenance_terakhir: parseDate(tool.tanggal_maintenance_terakhir) || prev.tanggal_maintenance_terakhir,
        catatan_keterangan: tool.catatan_keterangan || tool.catatan || tool.deskripsi || prev.catatan_keterangan,
        foto_tool: null, // Don't pre-fill file input, keep as null
      }));
    } catch (error) {
      console.error('Error fetching tool:', error);
      alert('Gagal memuat data tool');
      navigate('/tools');
    } finally {
      setFetching(false);
    }
  };

  if (!isAdmin) {
    navigate('/tools');
    return null;
  }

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
      
      // Informasi Utama - hanya kirim jika ada nilai
      if (formData.nama_tool) submitData.append('nama_tool', formData.nama_tool);
      if (formData.kategori) submitData.append('kategori', formData.kategori);
      if (formData.merek_tipe) submitData.append('merek_tipe', formData.merek_tipe);
      if (formData.nomor_seri) submitData.append('nomor_seri', formData.nomor_seri);
      
      // Status & Kepemilikan - hanya kirim jika ada nilai
      if (formData.kondisi) submitData.append('kondisi', formData.kondisi);
      if (formData.status_kepemilikan) submitData.append('status_kepemilikan', formData.status_kepemilikan);
      if (formData.field_engineer_name) submitData.append('field_engineer_name', formData.field_engineer_name);
      
      // Informasi Tambahan
      if (formData.tanggal_terima) submitData.append('tanggal_terima', formData.tanggal_terima);
      if (formData.tanggal_kalibrasi_terakhir) submitData.append('tanggal_kalibrasi_terakhir', formData.tanggal_kalibrasi_terakhir);
      if (formData.tanggal_maintenance_terakhir) submitData.append('tanggal_maintenance_terakhir', formData.tanggal_maintenance_terakhir);
      if (formData.catatan_keterangan) submitData.append('catatan_keterangan', formData.catatan_keterangan);
      
      // Dokumentasi
      if (formData.foto_tool) submitData.append('foto_tool', formData.foto_tool);

      await api.put(`/tools/${id}`, submitData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      navigate('/tools');
    } catch (error) {
      console.error('Error updating tool:', error);
      const apiMessage = error.response?.data?.message;
      const apiErrors = error.response?.data?.errors;
      const apiErrorsStr = apiErrors ? JSON.stringify(apiErrors) : '';
      alert(apiMessage || apiErrorsStr || error.message || 'Gagal mengupdate tool');
    } finally {
      setLoading(false);
    }
  };

  const kategoriOptions = [
    { value: 'alat_fo', label: 'Alat FO' },
    { value: 'alat_ukur', label: 'Alat Ukur' },
    { value: 'alat_listrik', label: 'Alat Listrik' },
    { value: 'alat_mekanik', label: 'Alat Mekanik' },
    { value: 'apd', label: 'APD' },
    { value: 'lainnya', label: 'Lainnya' },
  ];

  const kondisiOptions = [
    { value: 'baik', label: 'Baik' },
    { value: 'rusak', label: 'Rusak' },
    { value: 'maintenance', label: 'Maintenance' },
    { value: 'hilang', label: 'Hilang' },
  ];

  const statusKepemilikanOptions = [
    { value: 'milik_perusahaan', label: 'Milik Perusahaan' },
    { value: 'pribadi_fe', label: 'Pribadi FE' },
  ];

  if (fetching) {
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
      <div className="p-4 lg:p-6 space-y-6">
        <div>
          <button
            onClick={() => navigate('/tools')}
            className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-2 flex items-center gap-1 text-sm lg:text-base"
          >
            <span className="material-icons text-lg">arrow_back</span>
            <span>Kembali ke Tools</span>
          </button>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">
            Edit Data Tools FE
          </h1>
          <p className="text-sm lg:text-base text-gray-600 dark:text-gray-400 mt-1">
            Edit data tools Field Engineer
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 lg:p-6 space-y-6">
          {/* Informasi Utama */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Informasi Utama</h2>
            <div className="space-y-4">
              {/* Nama Tool */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Nama Tools <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="nama_tool"
                  value={formData.nama_tool}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                  required
                />
              </div>

              {/* Kategori / Jenis Tools */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Kategori / Jenis Tools <span className="text-red-500">*</span>
                </label>
                <select
                  name="kategori"
                  value={formData.kategori}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                  required
                >
                  <option value="">Pilih Kategori</option>
                  {kategoriOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Merek / Tipe */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Merek / Tipe
                </label>
                <input
                  type="text"
                  name="merek_tipe"
                  value={formData.merek_tipe}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Contoh: Fluke, Klein Tools, dll"
                />
              </div>

              {/* Nomor Seri */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Nomor Seri
                </label>
                <input
                  type="text"
                  name="nomor_seri"
                  value={formData.nomor_seri}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Nomor seri tools (opsional)"
                />
              </div>
            </div>
          </div>

          {/* Status & Kepemilikan */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Status & Kepemilikan</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Kondisi Tools */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Kondisi Tools <span className="text-red-500">*</span>
                </label>
                <select
                  name="kondisi"
                  value={formData.kondisi}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                  required
                >
                  {kondisiOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Kepemilikan */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Status Kepemilikan <span className="text-red-500">*</span>
                </label>
                <select
                  name="status_kepemilikan"
                  value={formData.status_kepemilikan}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                  required
                >
                  {statusKepemilikanOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Digunakan oleh (Field Engineer) */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Digunakan oleh (Field Engineer) - Nama
                </label>
                <input
                  type="text"
                  name="field_engineer_name"
                  value={formData.field_engineer_name}
                  onChange={handleChange}
                  placeholder="Isi nama Field Engineer (opsional)"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Informasi Tambahan */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Informasi Tambahan</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Tanggal Terima Tools */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Tanggal Terima Tools
                </label>
                <input
                  type="date"
                  name="tanggal_terima"
                  value={formData.tanggal_terima}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                />
              </div>

              {/* Tanggal Kalibrasi Terakhir */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Tanggal Kalibrasi Terakhir
                </label>
                <input
                  type="date"
                  name="tanggal_kalibrasi_terakhir"
                  value={formData.tanggal_kalibrasi_terakhir}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                />
              </div>

              {/* Tanggal Maintenance Terakhir */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Tanggal Maintenance Terakhir
                </label>
                <input
                  type="date"
                  name="tanggal_maintenance_terakhir"
                  value={formData.tanggal_maintenance_terakhir}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>

            {/* Catatan / Keterangan */}
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Catatan / Keterangan
              </label>
              <textarea
                name="catatan_keterangan"
                value={formData.catatan_keterangan}
                onChange={handleChange}
                rows={4}
                placeholder="Catatan atau keterangan tambahan tentang tools..."
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>

          {/* Dokumentasi */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Dokumentasi</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Upload Foto Tools
              </label>
              <input
                type="file"
                name="foto_tool"
                accept="image/*"
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
              />
              {formData.foto_tool && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  File baru: {formData.foto_tool.name}
                </p>
              )}
            </div>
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
              onClick={() => navigate('/tools')}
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
