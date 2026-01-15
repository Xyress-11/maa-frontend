import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import MainLayout from '../components/Layout/MainLayout';
import GDriveDashboard from '../components/GDriveDashboard';

// ============================================
// CONTOH: Halaman Dashboard dengan GDrive
// ============================================
// Halaman ini menggabungkan:
// 1. Existing dashboard elements
// 2. Google Drive files dashboard
// 3. Responsive layout

export default function DashboardWithGDrive() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' atau 'gdrive'

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white shadow rounded-lg p-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
            Selamat datang, {user?.name || 'User'}
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-4 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'overview'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            📊 Overview
          </button>
          <button
            onClick={() => setActiveTab('gdrive')}
            className={`px-4 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'gdrive'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            📁 Google Drive
          </button>
        </div>

        {/* Tab Content */}
        <div className="bg-white shadow rounded-lg p-6">
          {activeTab === 'overview' ? (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900">Overview</h2>
              <p className="text-gray-600">
                Ini adalah halaman overview utama dashboard.
              </p>
              {/* Masukkan content lama di sini */}
            </div>
          ) : (
            <GDriveDashboard />
          )}
        </div>
      </div>
    </MainLayout>
  );
}

export default function MyPage() {
  return <GDriveDashboard />;
}
