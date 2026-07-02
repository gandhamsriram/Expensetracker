import React from 'react';
import { User, Bell, Shield, Moon } from 'lucide-react';

const Settings = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Settings</h1>
          <p className="text-slate-400 mt-1">Manage your account preferences.</p>
        </div>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-white/10">
          <h2 className="text-xl font-bold text-white">Account Settings</h2>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-500/20 rounded-lg text-indigo-400">
                <User className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-medium text-white">Profile Information</h3>
                <p className="text-sm text-slate-400">Update your photo and personal details</p>
              </div>
            </div>
            <button className="glass-button-secondary px-4 py-2 rounded-lg text-sm">Edit</button>
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-500/20 rounded-lg text-purple-400">
                <Bell className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-medium text-white">Notifications</h3>
                <p className="text-sm text-slate-400">Manage your email and push notifications</p>
              </div>
            </div>
            <div className="relative inline-block w-12 h-6 transition duration-200 ease-in-out rounded-full cursor-pointer bg-indigo-600">
              <span className="absolute left-0 inline-block w-6 h-6 bg-white border border-gray-300 rounded-full shadow transform translate-x-6 transition-transform duration-200 ease-in-out"></span>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-500/20 rounded-lg text-emerald-400">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-medium text-white">Security</h3>
                <p className="text-sm text-slate-400">Change password and 2FA settings</p>
              </div>
            </div>
            <button className="glass-button-secondary px-4 py-2 rounded-lg text-sm">Manage</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
