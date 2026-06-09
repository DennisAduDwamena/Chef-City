'use client'

import React from 'react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import { usePathname } from 'next/navigation';

const LayoutContent = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const isLoginPage = pathname === '/login';

  return (
    <>
      {!isLoginPage && <Sidebar />}
      <main className={`flex-1 flex flex-col h-full relative overflow-hidden ${isLoginPage ? 'bg-gray-50' : 'bg-[#f4f5f7]'}`}>
        {children}
      </main>
    </>
  );
};

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <LayoutContent>{children}</LayoutContent>
    </AuthProvider>
  );
}
