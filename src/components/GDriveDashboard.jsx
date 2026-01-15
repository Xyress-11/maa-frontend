import { useEffect, useState } from 'react';
import axios from 'axios';

// ============================================
// PENJELASAN KOMPONEN GDriveDashboard
// ============================================
// Komponen ini menampilkan file dari Google Drive
// Fitur:
// 1. Fetch data saat halaman dibuka
// 2. Tampilkan dalam tabel
// 3. Format ukuran file (B, KB, MB)
// 4. Tombol refresh manual
// 5. Loading state dan error handling

export default function GDriveDashboard() {
  // State untuk menyimpan data
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  // URL backend (sesuaikan dengan environment)
  const API_URL = import.meta.env.VITE_GDRIVE_API || 'http://localhost:5000';

  // ============================================
  // Fungsi: Format ukuran file
  // ============================================
  // Mengubah bytes menjadi format readable (B, KB, MB, GB)
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  // ============================================
  // Fungsi: Format tanggal
  // ============================================
  // Mengubah ISO date menjadi format readable
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  // ============================================
  // Fungsi: Fetch file dari API
  // ============================================
  const fetchFiles = async () => {
    setLoading(true);
    setError(null);
    try {
      // Memanggil backend API
      // Backend akan mengambil file dari Google Drive API
      const response = await axios.get(`${API_URL}/api/files`);
      
      if (response.data.success) {
        setFiles(response.data.files || []);
        setLastUpdated(new Date());
      } else {
        throw new Error(response.data.message || 'Failed to fetch files');
      }
    } catch (err) {
      console.error('Error fetching files:', err);
      setError(
        err.response?.data?.message || 
        err.message || 
        'Failed to fetch files from Google Drive'
      );
      setFiles([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data saat komponen dimount
  useEffect(() => {
    fetchFiles();
  }, []);

  // ============================================
  // RENDER: Loading State
  // ============================================
  if (loading && files.length === 0) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-gray-600">Mengambil file dari Google Drive...</p>
        </div>
      </div>
    );
  }

  // ============================================
  // RENDER: Error State
  // ============================================
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
        <p className="text-red-700 font-semibold">Gagal memuat file</p>
        <p className="text-red-600 text-sm mt-1">{error}</p>
        <button
          onClick={fetchFiles}
          className="mt-2 px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  // ============================================
  // RENDER: Main Component
  // ============================================
  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Google Drive Files</h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
            Total: {files.length} file
            {lastUpdated && (
              <> • Diperbarui: {formatDate(lastUpdated)}</>
            )}
          </p>
        </div>
        <button
          onClick={fetchFiles}
          disabled={loading}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Memperbarui...' : 'Refresh'}
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
        {files.length === 0 ? (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400">
            Tidak ada file dalam folder ini
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                  Nama File
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                  Ukuran
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                  Terakhir Diubah
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                  Tipe
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {files.map((file) => (
                <tr
                  key={file.id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-b dark:border-gray-700 last:border-b-0"
                >
                  {/* Kolom: Nama File */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">
                        {file.mimeType?.includes('folder') ? '📁' : '📄'}
                      </span>
                      <a
                        href={`https://drive.google.com/file/d/${file.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline truncate font-medium"
                        title={file.name}
                      >
                        {file.name}
                      </a>
                    </div>
                  </td>

                  {/* Kolom: Ukuran */}
                  <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-200">
                    {formatFileSize(file.size)}
                  </td>

                  {/* Kolom: Terakhir Diubah */}
                  <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-200">
                    {formatDate(file.modifiedTime)}
                  </td>

                  {/* Kolom: Tipe File */}
                  <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-400">
                    {file.mimeType?.split('/')[1] || 'unknown'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
