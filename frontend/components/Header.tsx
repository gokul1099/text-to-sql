'use client';

import React from 'react';
import { DatabaseInfo } from './types';

interface HeaderProps {
  databases: DatabaseInfo[];
  selectedDb: string;
  onSelectDb: (dbId: string) => void;
}

export default function Header({ databases, selectedDb, onSelectDb }: HeaderProps) {
  return (
    <header className="flex h-16 w-full items-center justify-between border-b border-zinc-800/80 bg-[#0c1017] px-6">
      {/* Logo */}
      <div className="flex items-center gap-2">
        <div className="flex h-6 w-6 items-center justify-center rounded bg-[#e2ad42] font-black text-black shadow-lg shadow-[#e2ad42]/10 select-none">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4.5 w-4.5"
          >
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        </div>
        <span className="text-lg font-bold tracking-tight text-white select-none">
          SQL<span className="text-[#e2ad42]">Bridge</span>
        </span>
      </div>

      {/* Database Select Dropdown */}
      <div className="flex items-center gap-3">
        <span className="text-xxs font-bold tracking-widest text-zinc-500 uppercase select-none">
          Database
        </span>
        <div className="relative">
          <select
            value={selectedDb}
            onChange={(e) => onSelectDb(e.target.value)}
            className="h-9 min-w-[200px] cursor-pointer appearance-none rounded-md border border-zinc-800 bg-[#161f30] pl-4 pr-10 text-sm font-semibold text-zinc-200 outline-none transition-all duration-200 hover:border-zinc-700 hover:bg-[#1a2538] focus:border-[#e2ad42] focus:ring-1 focus:ring-[#e2ad42]"
          >
            {databases.map((db) => (
              <option key={db.id} value={db.id} className="bg-[#0c1017] text-zinc-200">
                {db.id}
              </option>
            ))}
          </select>
          {/* Custom Chevron Down SVG */}
          <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2.5"
              stroke="currentColor"
              className="h-4 w-4"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
            </svg>
          </div>
        </div>
      </div>
    </header>
  );
}
