'use client';

import React, { useState, useEffect } from 'react';
import { DatabaseSchema, TableMetadata } from './types';

interface SidebarProps {
  selectedDb: string;
  schema: DatabaseSchema | null;
  loading: boolean;
}

export default function Sidebar({ selectedDb, schema, loading }: SidebarProps) {
  // Store expanded state for each table
  const [expandedTables, setExpandedTables] = useState<Record<string, boolean>>({});

  // Reset/Set default expanded state when schema changes
  useEffect(() => {
    if (schema && schema.tables && schema.tables.length > 0) {
      const initial: Record<string, boolean> = {};
      schema.tables.forEach((table, idx) => {
        // Expand the first table by default, or the table named "students" to match the mockup
        if (table.name === 'students' || (idx === 0 && !schema.tables.some(t => t.name === 'students'))) {
          initial[table.name] = true;
        } else {
          initial[table.name] = false;
        }
      });
      setExpandedTables(initial);
    }
  }, [schema]);

  const toggleTable = (tableName: string) => {
    setExpandedTables((prev) => ({
      ...prev,
      [tableName]: !prev[tableName],
    }));
  };

  return (
    <aside className="flex w-[290px] flex-col border-r border-zinc-800/80 bg-[#0c1017] p-5 select-none shrink-0 overflow-y-auto">
      {/* Schema Title */}
      <div className="mb-4">
        <span className="text-xxs font-semibold tracking-wider text-zinc-500 uppercase">
          Schema &mdash; {selectedDb}
        </span>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex flex-col gap-3 py-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-12 w-full animate-pulse rounded-md bg-zinc-800/40" />
          ))}
        </div>
      )}

      {/* Error or Empty State */}
      {!loading && (!schema || !schema.tables || schema.tables.length === 0) && (
        <div className="rounded-md border border-zinc-800/40 bg-zinc-900/10 p-4 text-center">
          <span className="text-xs text-zinc-500">No schema details available.</span>
        </div>
      )}

      {/* Tables List */}
      {!loading && schema && schema.tables && (
        <div className="flex flex-col gap-3.5">
          {schema.tables.map((table) => {
            const isExpanded = !!expandedTables[table.name];
            return (
              <div
                key={table.name}
                className="overflow-hidden rounded-md border border-zinc-800/40 bg-[#121822] shadow-sm transition-all duration-200"
              >
                {/* Table Header Toggle Button */}
                <button
                  onClick={() => toggleTable(table.name)}
                  className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors duration-150 hover:bg-zinc-800/20"
                >
                  <span className="text-sm font-semibold tracking-wide text-[#70e0de]">
                    {table.name}
                  </span>
                  
                  {/* Expand/Collapse Chevron Icon */}
                  <span className="text-zinc-500 transition-transform duration-200">
                    {isExpanded ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        className="h-4 w-4"
                      >
                        <path
                          fillRule="evenodd"
                          d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                          clipRule="evenodd"
                        />
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        className="h-4 w-4"
                      >
                        <path
                          fillRule="evenodd"
                          d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </span>
                </button>

                {/* Table Columns List (Expanded View) */}
                {isExpanded && (
                  <div className="border-t border-zinc-800/40 bg-[#0f141d]/60 px-4 py-2 text-xs">
                    <div className="flex flex-col divide-y divide-zinc-800/20">
                      {table.columns.map((col) => (
                        <div
                          key={col.name}
                          className="flex items-center justify-between py-2 text-zinc-300"
                        >
                          {/* Column Name & Badge */}
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-zinc-100">{col.name}</span>
                            {col.pk && (
                              <span className="rounded bg-[#ebb456]/10 px-1 py-0.5 text-[9px] font-black uppercase tracking-wider text-[#ebb456] border border-[#ebb456]/20">
                                PK
                              </span>
                            )}
                            {col.fk && (
                              <span className="rounded bg-[#a78bfa]/10 px-1 py-0.5 text-[9px] font-black uppercase tracking-wider text-[#a78bfa] border border-[#a78bfa]/20">
                                FK
                              </span>
                            )}
                          </div>

                          {/* Data Type */}
                          <span className="font-mono text-[11px] text-zinc-500">
                            {col.type}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </aside>
  );
}
