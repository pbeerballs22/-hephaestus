import React, { createContext, useContext } from 'react';
import { useApi } from '../hooks/useApi';
import { configApi } from '../services/api';

const ConfigContext = createContext(null);

export function ConfigProvider({ children }) {
  const { data, loading, error } = useApi(() => configApi.get());

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-amber-400 text-lg animate-pulse">Loading Hephaestus...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-red-400">
          <p className="text-lg font-semibold">Failed to connect to server</p>
          <p className="text-sm mt-2">{error}</p>
          <p className="text-slate-500 text-sm mt-1">Make sure the API server is running on port 3001</p>
        </div>
      </div>
    );
  }

  return <ConfigContext.Provider value={data}>{children}</ConfigContext.Provider>;
}

export function useConfig() {
  const ctx = useContext(ConfigContext);
  if (!ctx) throw new Error('useConfig must be used within a ConfigProvider');
  return ctx;
}
