'use client';

import React from 'react';
import { AppStoreProvider } from '@/hooks/useAppStore';
import { ToastProvider } from './ToastProvider';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AppStoreProvider>
      <ToastProvider>{children}</ToastProvider>
    </AppStoreProvider>
  );
}
