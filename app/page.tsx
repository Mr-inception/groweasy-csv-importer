"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import ImportModal from "@/components/ImportModal";
import LeadsResultTable from "@/components/LeadsResultTable";
import ThemeToggle from "@/components/ThemeToggle";
import { CRMRecord, SkippedRecord } from "@/lib/types";

export default function Home() {
  const [modalOpen, setModalOpen] = useState(false);
  const [leads, setLeads] = useState<CRMRecord[]>([]);
  const [skipped, setSkipped] = useState<SkippedRecord[]>([]);
  const [hasImported, setHasImported] = useState(false);

  function handleComplete(imported: CRMRecord[], skippedRows: SkippedRecord[]) {
    setLeads((prev) => [...prev, ...imported]);
    setSkipped((prev) => [...prev, ...skippedRows]);
    setModalOpen(false);
    setHasImported(true);
  }

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar />

      <main className="flex-1 px-4 py-6 sm:px-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              Lead Sources
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Connect, manage, and control all your lead channels from one dashboard.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              onClick={() => setModalOpen(true)}
              className="rounded-lg bg-[#294744] px-5 py-2.5 text-sm font-medium text-white hover:opacity-90"
            >
              ⬆ Import Leads via CSV
            </button>
          </div>
        </div>

        {hasImported && (
          <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Imported</p>
              <p className="text-2xl font-semibold text-[#294744] dark:text-emerald-400">
                {leads.length}
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Skipped</p>
              <p className="text-2xl font-semibold text-red-500 dark:text-red-400">
                {skipped.length}
              </p>
            </div>
          </div>
        )}

        {hasImported ? (
          <LeadsResultTable leads={leads} skipped={skipped} />
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-16 text-center text-gray-400 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-500">
            No leads yet. Click "Import Leads via CSV" to get started.
          </div>
        )}
      </main>

      {modalOpen && (
        <ImportModal onClose={() => setModalOpen(false)} onComplete={handleComplete} />
      )}
    </div>
  );
}