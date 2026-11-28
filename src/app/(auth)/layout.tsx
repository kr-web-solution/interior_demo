import React from 'react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#F7F5F0] text-[#252923]">{children}</div>;
}
