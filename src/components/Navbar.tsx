"use client";

import Link from "next/link";
import { useState } from "react";
import LogoutButton from "./LogoutButton";

export default function NavbarClient({ user, role }: { user: boolean, role: string | null }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <img src="/logo.png" alt="Logo" className="h-8 w-auto object-contain" />
              <span className="text-xl font-extrabold tracking-tight">
                Locum<span className="text-blue-500">MVP</span>
              </span>
            </Link>
          </div>

          <div className="hidden sm:flex space-x-6 items-center">
            {/* Only show Find Professionals to logged-in Practices */}
            {user && role === "PROVIDER" && (
               <Link href="/directory" className="text-slate-300 hover:text-white transition-colors font-medium">Find Professionals</Link>
            )}
            
            {user ? (
              <>
                {role === "ADMIN" && <Link href="/admin" className="text-slate-300 hover:text-white font-medium">Admin</Link>}
                {role === "PROVIDER" && <Link href="/provider/dashboard" className="text-slate-300 hover:text-white font-medium">My Practice</Link>}
                {role === "PROFESSIONAL" && <Link href="/professional/dashboard" className="text-slate-300 hover:text-white font-medium">My Dashboard</Link>}
                <LogoutButton />
              </>
            ) : (
              <>
                <Link href="/login" className="text-slate-300 hover:text-white font-medium">Log In</Link>
                <Link href="/register" className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-semibold">Join the Network</Link>
              </>
            )}
          </div>

          <div className="flex sm:hidden items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-slate-300 hover:text-white focus:outline-none">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="sm:hidden bg-slate-800 border-t border-slate-700">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {user && role === "PROVIDER" && (
              <Link href="/directory" className="block px-3 py-2 text-slate-300 hover:text-white font-medium">Find Professionals</Link>
            )}
            {user ? (
              <>
                {role === "ADMIN" && <Link href="/admin" className="block px-3 py-2 text-slate-300 hover:text-white font-medium">Admin</Link>}
                {role === "PROVIDER" && <Link href="/provider/dashboard" className="block px-3 py-2 text-slate-300 hover:text-white font-medium">My Practice</Link>}
                {role === "PROFESSIONAL" && <Link href="/professional/dashboard" className="block px-3 py-2 text-slate-300 hover:text-white font-medium">My Dashboard</Link>}
                <div className="px-3 py-2"><LogoutButton /></div>
              </>
            ) : (
              <>
                <Link href="/login" className="block px-3 py-2 text-slate-300 hover:text-white font-medium">Log In</Link>
                <Link href="/register" className="block px-3 py-2 mt-2 bg-blue-600 text-white rounded-lg text-center font-semibold">Join the Network</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}