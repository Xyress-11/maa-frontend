import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';
import MainLayout from '../components/Layout/MainLayout';

function Row({ label, value }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 py-3 border-b border-gray-200 dark:border-gray-700">
      <div className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</div>
      <div className="sm:col-span-2 text-sm text-gray-900 dark:text-white break-words">
        {value ?? '-'}
      </div>
    </div>
  );
}

function formatDateOnly(value) {
  if (!value) return '-';
  if (typeof value === 'string') {
    const s = value.trim();
    if (!s) return '-';
    if (s.includes('T')) return s.split('T')[0];
    // already date-only (e.g. 2025-12-30)
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    const d = new Date(s);
    if (!Number.isNaN(d.getTime())) return d.toISOString().split('T')[0];
    return s;
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().split('T')[0];
  }
  return String(value);
}

export default function ToolDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [tool, setTool] = useState(null);
  const [photoError, setPhotoError] = useState(false);

  useEffect(() => {
    const fetchTool = async () => {
      try {
        const res = await api.get(`/tools/${id}`);
        setTool(res.data);
      } catch (err) {
        console.error('Error fetching tool detail:', err);
        alert('Gagal memuat detail tool');
        navigate('/tools');
      } finally {
        setLoading(false);
      }
    };

    fetchTool();
  }, [id, navigate]);

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </MainLayout>
    );
  }

  const statusKepemilikanLabel =
    tool?.status_kepemilikan === 'milik_perusahaan'
      ? 'Milik Perusahaan'
      : tool?.status_kepemilikan === 'pribadi_fe'
        ? 'Pribadi FE'
        : '-';

  const digunakanOleh =
    tool?.field_engineer_name ||
    tool?.field_engineer?.name ||
    tool?.current_assignment?.field_engineer?.name ||
    '-';

  const apiBase = api?.defaults?.baseURL || '';
  const backendBase = apiBase.replace(/\/api\/?$/, '');

  const fotoPathRaw = tool?.foto_tool || '';
  const fotoPath = typeof fotoPathRaw === 'string' ? fotoPathRaw.trim() : '';
  const fotoUrl = (() => {
    if (!fotoPath) return '';
    if (/^https?:\/\//i.test(fotoPath)) return fotoPath;

    const cleaned = fotoPath.replace(/^\/+/, '');
    if (cleaned.startsWith('storage/')) return `${backendBase}/${cleaned}`;
    if (cleaned.startsWith('public/')) return `${backendBase}/${cleaned}`;

    // default laravel public disk path
    return `${backendBase}/storage/${cleaned}`;
  })();

  return (
    <MainLayout>
      <div className="p-4 lg:p-6 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <button
              onClick={() => navigate('/tools')}
              className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-2 flex items-center gap-1 text-sm lg:text-base"
            >
              <span className="material-icons text-lg">arrow_back</span>
              <span>Kembali ke Tools</span>
            </button>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">
              Detail Tool
            </h1>
            <p className="text-sm lg:text-base text-gray-600 dark:text-gray-400 mt-1">
              {tool?.nama_tool || '-'}
            </p>
          </div>

          <Link
            to={`/tools/${id}/edit`}
            className="bg-primary-600 text-white px-4 py-2.5 rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 text-sm"
          >
            <span className="material-icons text-lg">edit</span>
            <span>Edit</span>
          </Link>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 lg:p-6">
          <Row label="Kode Tool" value={tool?.kode_tool || '-'} />
          <Row label="Nama Tool" value={tool?.nama_tool || '-'} />
          <Row label="Kategori" value={tool?.kategori || tool?.jenis_tool || '-'} />
          <Row label="Merek/Tipe" value={tool?.merek_tipe || '-'} />
          <Row label="Nomor Seri" value={tool?.nomor_seri || '-'} />
          <Row label="Kondisi" value={tool?.kondisi || '-'} />
          <Row label="Status Kepemilikan" value={statusKepemilikanLabel} />
          <Row label="Digunakan Oleh" value={digunakanOleh} />
          <Row label="Tanggal Terima" value={formatDateOnly(tool?.tanggal_terima)} />
          <Row label="Tanggal Kalibrasi Terakhir" value={formatDateOnly(tool?.tanggal_kalibrasi_terakhir)} />
          <Row label="Tanggal Maintenance Terakhir" value={formatDateOnly(tool?.tanggal_maintenance_terakhir)} />
          <Row label="Catatan/Keterangan" value={tool?.catatan_keterangan || tool?.catatan || tool?.deskripsi || '-'} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 py-3 border-b border-gray-200 dark:border-gray-700">
            <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Foto Tool</div>
            <div className="sm:col-span-2">
              {!fotoUrl ? (
                <div className="text-sm text-gray-900 dark:text-white">-</div>
              ) : (
                <div className="space-y-2">
                  {!photoError ? (
                    <img
                      src={fotoUrl}
                      alt={`Foto ${tool?.nama_tool || 'tool'}`}
                      className="w-full max-w-xl rounded-lg border border-gray-200 dark:border-gray-700 object-contain bg-white dark:bg-gray-900"
                      onError={() => setPhotoError(true)}
                    />
                  ) : (
                    <div className="text-sm text-red-600 dark:text-red-400">
                      Gagal memuat gambar. Path: {fotoPath}
                    </div>
                  )}
                  <a
                    href={fotoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400"
                  >
                    Buka gambar di tab baru →
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}


