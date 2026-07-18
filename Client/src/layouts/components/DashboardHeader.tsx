import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  FiMenu,
  FiChevronDown,
  FiLogOut,
  FiKey,
  FiUsers,
} from 'react-icons/fi';
import { logoutThunk } from '@/features/auth/auth-async-thunk';
import type { AppDispatch, RootState } from '@/app/store';
import { getRoleBadgeColor, getRoleDisplayName } from '@/utils/commonUtils';

interface DashboardHeaderProps {
  setSidebarOpen: (open: boolean) => void;
  filteredNavItems: Array<{
    name: string;
    path: string;
  }>;
}

const DashboardHeader = ({ setSidebarOpen, filteredNavItems }: DashboardHeaderProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state: RootState) => state.auth);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await dispatch(logoutThunk()).unwrap();
      navigate('/login');
    } catch {
      navigate('/login');
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 shadow-sm">
      <div className="flex items-center justify-between px-6 py-4">
        <button
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden text-gray-500 hover:text-gray-700"
        >
          <FiMenu className="w-6 h-6" />
        </button>

        <div className="hidden lg:block">
          <h2 className="text-xl font-semibold text-gray-900">
            {filteredNavItems.find((item) => item.path === location.pathname)?.name || 'Employees'}
          </h2>
        </div>

        <div className="lg:hidden flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
            <FiUsers className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold text-gray-900">EMS</span>
        </div>

        <div className="hidden lg:flex items-center space-x-4">
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${getRoleBadgeColor(
              user?.role || ''
            )}`}
          >
            {getRoleDisplayName(user?.role || '')}
          </span>

          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center space-x-3 px-3 py-2 rounded-xl hover:bg-gray-100 transition"
            >
              <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
              <FiChevronDown
                className={`w-4 h-4 text-gray-500 transition-transform ${
                  userMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {userMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setUserMenuOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-20">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-sm font-semibold text-gray-900">{user?.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{user?.email}</p>
                    <p className="text-xs text-gray-400 mt-1">ID: {user?.employeeId}</p>
                  </div>
                  <Link
                    to="/change-password"
                    className="w-full flex items-center space-x-3 px-4 py-2.5 text-gray-700 hover:bg-gray-50 transition"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <FiKey className="w-4 h-4" />
                    <span className="font-medium text-sm">Change Password</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-3 px-4 py-2.5 text-red-600 hover:bg-red-50 transition"
                  >
                    <FiLogOut className="w-4 h-4" />
                    <span className="font-medium text-sm">Logout</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        <button
          onClick={() => setUserMenuOpen(!userMenuOpen)}
          className="lg:hidden"
        >
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
        </button>
      </div>

      {userMenuOpen && (
        <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm font-semibold text-gray-900">{user?.name}</p>
              <p className="text-xs text-gray-500">{user?.email}</p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getRoleBadgeColor(
                user?.role || ''
              )}`}
            >
              {getRoleDisplayName(user?.role || '')}
            </span>
          </div>
          <Link
            to="/change-password"
            className="w-full flex items-center justify-center space-x-2 px-4 py-2 mb-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition"
            onClick={() => setUserMenuOpen(false)}
          >
            <FiKey className="w-4 h-4" />
            <span className="font-medium text-sm">Change Password</span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
          >
            <FiLogOut className="w-4 h-4" />
            <span className="font-medium text-sm">Logout</span>
          </button>
        </div>
      )}
    </header>
  );
};

export default DashboardHeader;
