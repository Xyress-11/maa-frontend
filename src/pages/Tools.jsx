import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';
import { shortenCode } from '../utils/formatters';
import MainLayout from '../components/Layout/MainLayout';
import QRScanner from '../components/QRScanner';

export default function Tools() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [tools, setTools] = useState([]);
  const [fieldEngineers, setFieldEngineers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    kondisi: '',
    kategori: '',
    status_kepemilikan: '',
    search: '',
  });
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showBorrowModal, setShowBorrowModal] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [selectedTool, setSelectedTool] = useState(null);
  const [assignData, setAssignData] = useState({
    field_engineer_id: '',
    tanggal_assign: new Date().toISOString().split('T')[0],
    keterangan: '',
  });
  const [borrowData, setBorrowData] = useState({
    tool_id: '',
    field_engineer_id: isAdmin ? '' : user?.id,
    tanggal_assign: new Date().toISOString().split('T')[0],
    keterangan: '',
  });

  useEffect(() => {
    fetchTools();
  }, [filters]);

  useEffect(() => {
    if (isAdmin) {
      fetchFieldEngineers();
    }
  }, [isAdmin]);

  const fetchTools = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.kondisi) params.append('kondisi', filters.kondisi);
      if (filters.kategori) params.append('kategori', filters.kategori);
      if (filters.status_kepemilikan) params.append('status_kepemilikan', filters.status_kepemilikan);
      if (filters.search) params.append('search', filters.search);

      const endpoint = isAdmin ? '/tools' : '/tools/my-tools';
      const response = await api.get(`${endpoint}?${params.toString()}`);
      setTools(Array.isArray(response.data) ? response.data : (response.data.data || []));
    } catch (error) {
      console.error('Error fetching tools:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFieldEngineers = async () => {
    try {
      const response = await api.get('/users/field-engineers');
      setFieldEngineers(response.data);
    } catch (error) {
      console.error('Error fetching field engineers:', error);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleAssign = async () => {
    if (!selectedTool || !assignData.field_engineer_id) {
      alert('Pilih Field Engineer terlebih dahulu');
      return;
    }

    try {
      await api.post(`/tools/${selectedTool.id}/assign`, assignData);
      setShowAssignModal(false);
      setSelectedTool(null);
      setAssignData({
        field_engineer_id: '',
        tanggal_assign: new Date().toISOString().split('T')[0],
        keterangan: '',
      });
      fetchTools();
    } catch (error) {
      console.error('Error assigning tool:', error);
      alert(error.response?.data?.message || 'Gagal assign tool');
    }
  };

  const handleDelete = async (tool) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus tool "${tool.nama_tool}" (${tool.kode_tool})?`)) {
      return;
    }

    try {
      await api.delete(`/tools/${tool.id}`);
      fetchTools();
      alert('Tool berhasil dihapus');
    } catch (error) {
      console.error('Error deleting tool:', error);
      alert(error.response?.data?.message || 'Gagal menghapus tool');
    }
  };

  const handleBorrowQRScan = async (decodedText) => {
    try {
      if (!decodedText || typeof decodedText !== 'string' || decodedText.trim() === '') {
        alert('QR code tidak valid');
        setShowQRScanner(false);
        return;
      }

      // QR code format: TOOL-{kode_tool} atau bisa langsung kode_tool
      let kodeTool = decodedText.trim();
      if (kodeTool.startsWith('TOOL-')) {
        kodeTool = kodeTool.replace('TOOL-', '').trim();
      }

      if (kodeTool === '') {
        alert('QR code tidak valid');
        setShowQRScanner(false);
        return;
      }

      // Find tool by kode_tool
      const response = await api.get(`/tools?search=${encodeURIComponent(kodeTool)}`);
      const tools = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      const tool = tools.find(t => {
        if (!t || !t.kode_tool) return false;
        return t.kode_tool === kodeTool || t.kode_tool.includes(kodeTool);
      });
      
      if (tool && tool.id) {
        setBorrowData((prev) => ({ ...prev, tool_id: tool.id }));
        setSelectedTool(tool);
        setShowQRScanner(false);
        setShowBorrowModal(true);
      } else {
        alert('Tool tidak ditemukan dengan kode: ' + kodeTool);
        setShowQRScanner(false);
      }
    } catch (error) {
      console.error('Error finding tool:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Gagal mencari tool';
      alert(errorMessage);
      setShowQRScanner(false);
    }
  };

  const handleBorrow = async () => {
    if (!borrowData.tool_id || !borrowData.tanggal_assign) {
      alert('Data tidak lengkap');
      return;
    }

    try {
      // For FE, don't send field_engineer_id - backend will auto-assign to current user
      const payload = {
        tanggal_assign: borrowData.tanggal_assign,
        keterangan: borrowData.keterangan || '',
      };

      // Only send field_engineer_id if admin
      if (isAdmin && borrowData.field_engineer_id) {
        payload.field_engineer_id = borrowData.field_engineer_id;
      }

      await api.post(`/tools/${borrowData.tool_id}/assign`, payload);
      setShowBorrowModal(false);
      setBorrowData({
        tool_id: '',
        field_engineer_id: isAdmin ? '' : user?.id,
        tanggal_assign: new Date().toISOString().split('T')[0],
        keterangan: '',
      });
      setSelectedTool(null);
      fetchTools();
      alert('Tool berhasil dipinjam');
    } catch (error) {
      console.error('Error borrowing tool:', error);
      alert(error.response?.data?.message || 'Gagal meminjam tool');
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

  return (
    <MainLayout>
      <div className="space-y-4 lg:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">
              {isAdmin ? 'Data List Tools FE' : 'My Tools'}
            </h1>
            <p className="text-sm lg:text-base text-gray-600 dark:text-gray-400 mt-1">
              {isAdmin ? 'Manajemen tools Field Engineer' : 'Tools yang sedang Anda gunakan'}
            </p>
          </div>
          {isAdmin && (
            <Link
              to="/tools/new"
              className="bg-primary-600 text-white px-4 py-2.5 rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center gap-2 text-sm lg:text-base"
            >
              <span className="material-icons text-lg">add</span>
              <span>Tambah Tool</span>
            </Link>
          )}
        </div>

        {/* Filters */}
        {isAdmin && (
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Kondisi
                </label>
                <select
                  value={filters.kondisi}
                  onChange={(e) => handleFilterChange('kondisi', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                >
                  <option value="">Semua Kondisi</option>
                  <option value="baik">Baik</option>
                  <option value="rusak">Rusak</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="hilang">Hilang</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Kategori
                </label>
                <select
                  value={filters.kategori}
                  onChange={(e) => handleFilterChange('kategori', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                >
                  <option value="">Semua Kategori</option>
                  <option value="alat_fo">Alat FO</option>
                  <option value="alat_ukur">Alat Ukur</option>
                  <option value="alat_listrik">Alat Listrik</option>
                  <option value="alat_mekanik">Alat Mekanik</option>
                  <option value="apd">APD</option>
                  <option value="lainnya">Lainnya</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Status Kepemilikan
                </label>
                <select
                  value={filters.status_kepemilikan}
                  onChange={(e) => handleFilterChange('status_kepemilikan', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                >
                  <option value="">Semua Status</option>
                  <option value="milik_perusahaan">Milik Perusahaan</option>
                  <option value="pribadi_fe">Pribadi FE</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Search
                </label>
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  placeholder="Cari tool..."
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tools List - Mobile Card View */}
        <div className="lg:hidden space-y-4">
          {tools.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8 text-center text-gray-500 dark:text-gray-400">
              Tidak ada tools ditemukan
            </div>
          ) : (
            tools.map((tool) => (
              <div key={tool.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 border border-gray-100 dark:border-gray-700">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-gray-500 dark:text-gray-400" title={tool.kode_tool}>
                        {shortenCode(tool.kode_tool)}
                      </span>
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{tool.nama_tool}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {tool.kategori ? tool.kategori.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) : (tool.jenis_tool || '-')}
                      {tool.merek_tipe && ` • ${tool.merek_tipe}`}
                    </p>
                  </div>
                  <KondisiBadge kondisi={tool.kondisi} />
                </div>
                {tool.current_assignment && (
                  <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      <span className="font-medium">Assigned to:</span> {tool.current_assignment.field_engineer?.name}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      Since: {new Date(tool.current_assignment.tanggal_assign).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                )}
                {isAdmin && (
                  <div className="mt-3 flex gap-2">
                    {!tool.current_assignment && (
                      <button
                        onClick={() => {
                          setSelectedTool(tool);
                          setShowAssignModal(true);
                        }}
                        className="flex-1 bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 transition-colors text-sm"
                      >
                        Assign to FE
                      </button>
                    )}
                    <button
                      onClick={() => navigate(`/tools/${tool.id}`)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm flex items-center justify-center gap-1"
                      title="Detail"
                    >
                      <span className="material-icons text-sm">visibility</span>
                    </button>
                    <button
                      onClick={() => handleDelete(tool)}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm flex items-center justify-center gap-1"
                    >
                      <span className="material-icons text-sm">delete</span>
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Tools List - Desktop Table View */}
        <div className="hidden lg:block bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-yellow-50 dark:bg-gray-700">
                <tr>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white text-sm">Kode Tool</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white text-sm">Nama Tool</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white text-sm">Kategori</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white text-sm">Merek/Tipe</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white text-sm">Kondisi</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white text-sm">Status Kepemilikan</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white text-sm">Digunakan Oleh</th>
                  {isAdmin && (
                    <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white text-sm sticky right-0 bg-yellow-50 dark:bg-gray-700">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {tools.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 8 : 7} className="text-center py-8 text-gray-500 dark:text-gray-400">
                      Tidak ada tools ditemukan
                    </td>
                  </tr>
                ) : (
                  tools.map((tool) => (
                    <tr key={tool.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="py-3 px-4 text-sm text-gray-700 dark:text-gray-300" title={tool.kode_tool}>
                        <span className="font-mono">{shortenCode(tool.kode_tool)}</span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700 dark:text-gray-300">{tool.nama_tool}</td>
                      <td className="py-3 px-4 text-sm text-gray-700 dark:text-gray-300">
                        {tool.kategori ? tool.kategori.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) : (tool.jenis_tool || '-')}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700 dark:text-gray-300">{tool.merek_tipe || '-'}</td>
                      <td className="py-3 px-4 text-sm">
                        <KondisiBadge kondisi={tool.kondisi} />
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700 dark:text-gray-300">
                        {tool.status_kepemilikan === 'milik_perusahaan' ? 'Milik Perusahaan' : tool.status_kepemilikan === 'pribadi_fe' ? 'Pribadi FE' : '-'}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700 dark:text-gray-300">
                        {tool.field_engineer_name || tool.field_engineer?.name || tool.current_assignment?.field_engineer?.name || '-'}
                      </td>
                      {isAdmin && (
                        <td className="py-3 px-4 sticky right-0 bg-white dark:bg-gray-800">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => navigate(`/tools/${tool.id}`)}
                              className="text-gray-700 hover:text-gray-900 dark:text-gray-200 dark:hover:text-white flex items-center gap-1"
                              title="Detail"
                            >
                              <span className="material-icons text-sm">visibility</span>
                            </button>
                            <button
                              onClick={() => navigate(`/tools/${tool.id}/edit`)}
                              className="text-blue-600 hover:text-blue-700 flex items-center gap-1"
                              title="Edit"
                            >
                              <span className="material-icons text-sm">edit</span>
                            </button>
                            {!tool.field_engineer_id && !tool.current_assignment && (
                              <button
                                onClick={() => {
                                  setSelectedTool(tool);
                                  setShowAssignModal(true);
                                }}
                                className="text-primary-600 hover:text-primary-700 flex items-center gap-1"
                                title="Assign"
                              >
                                <span className="material-icons text-sm">person_add</span>
                              </button>
                            )}
                            <button
                              onClick={() => handleDelete(tool)}
                              className="text-red-600 hover:text-red-700 flex items-center gap-1"
                              title="Hapus"
                            >
                              <span className="material-icons text-sm">delete</span>
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Borrow Tool Button for FE */}
        {!isAdmin && (
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm">
            <button
              onClick={() => setShowQRScanner(true)}
              className="w-full bg-primary-600 text-white py-3 rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center gap-2 font-medium"
            >
              <span className="material-icons">qr_code_scanner</span>
              <span>Pinjam Tool (Scan QR)</span>
            </button>
          </div>
        )}

        {/* Assign Modal */}
        {showAssignModal && selectedTool && isAdmin && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Assign Tool</h2>
                <button
                  onClick={() => {
                    setShowAssignModal(false);
                    setSelectedTool(null);
                  }}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                >
                  <span className="material-icons text-gray-600 dark:text-gray-300">close</span>
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    <strong>Tool:</strong> {selectedTool.nama_tool} ({selectedTool.kode_tool})
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Field Engineer
                  </label>
                  <select
                    value={assignData.field_engineer_id}
                    onChange={(e) => setAssignData({ ...assignData, field_engineer_id: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  >
                    <option value="">Pilih Field Engineer</option>
                    {fieldEngineers.map((fe) => (
                      <option key={fe.id} value={fe.id}>
                        {fe.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Tanggal Assign
                  </label>
                  <input
                    type="date"
                    value={assignData.tanggal_assign}
                    onChange={(e) => setAssignData({ ...assignData, tanggal_assign: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Keterangan
                  </label>
                  <textarea
                    value={assignData.keterangan}
                    onChange={(e) => setAssignData({ ...assignData, keterangan: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleAssign}
                    className="flex-1 bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    Assign
                  </button>
                  <button
                    onClick={() => {
                      setShowAssignModal(false);
                      setSelectedTool(null);
                    }}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Borrow Modal for FE */}
        {showBorrowModal && selectedTool && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Pinjam Tool</h2>
                <button
                  onClick={() => {
                    setShowBorrowModal(false);
                    setSelectedTool(null);
                    setBorrowData({
                      tool_id: '',
                      field_engineer_id: isAdmin ? '' : user?.id,
                      tanggal_assign: new Date().toISOString().split('T')[0],
                      keterangan: '',
                    });
                  }}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                >
                  <span className="material-icons text-gray-600 dark:text-gray-300">close</span>
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    <strong>Tool:</strong> {selectedTool.nama_tool} ({selectedTool.kode_tool})
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500">
                    <strong>Jenis:</strong> {selectedTool.jenis_tool} | <strong>Kondisi:</strong> {selectedTool.kondisi}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Tanggal Pinjam <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={borrowData.tanggal_assign}
                    onChange={(e) => setBorrowData({ ...borrowData, tanggal_assign: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Keterangan
                  </label>
                  <textarea
                    value={borrowData.keterangan}
                    onChange={(e) => setBorrowData({ ...borrowData, keterangan: e.target.value })}
                    rows={3}
                    placeholder="Keterangan peminjaman..."
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleBorrow}
                    className="flex-1 bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    Pinjam Tool
                  </button>
                  <button
                    onClick={() => {
                      setShowBorrowModal(false);
                      setSelectedTool(null);
                      setBorrowData({
                        tool_id: '',
                        field_engineer_id: isAdmin ? '' : user?.id,
                        tanggal_assign: new Date().toISOString().split('T')[0],
                        keterangan: '',
                      });
                    }}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* QR Scanner Modal */}
        {showQRScanner && (
          <QRScanner
            onScanSuccess={isAdmin ? undefined : handleBorrowQRScan}
            onError={(error) => {
              console.error('QR Scan Error:', error);
              setShowQRScanner(false);
            }}
            onClose={() => {
              setShowQRScanner(false);
            }}
          />
        )}
      </div>
    </MainLayout>
  );
}

function KondisiBadge({ kondisi }) {
  const kondisiConfig = {
    baik: { label: 'Baik', color: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' },
    rusak: { label: 'Rusak', color: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' },
    perlu_perbaikan: { label: 'Perlu Perbaikan', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300' },
    hilang: { label: 'Hilang', color: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300' },
  };

  const config = kondisiConfig[kondisi] || kondisiConfig.baik;

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${config.color}`}>
      {config.label}
    </span>
  );
}

