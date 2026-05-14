'use client';

import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { ParentSidebar } from '@/components/parent/ParentSidebar';

export default function ParentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute requiredRole="ROLE_PARENT">
      <div className="flex h-screen">
        <ParentSidebar />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </ProtectedRoute>
  );
}
