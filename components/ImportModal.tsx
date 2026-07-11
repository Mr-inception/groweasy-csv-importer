"use client";

import { useRef, useState } from "react";
import Papa from "papaparse";
import { formatBytes } from "@/lib/formatBytes";
import { CRMRecord, SkippedRecord } from "@/lib/types";

interface Props {
  onClose: () => void;
  onComplete: (imported: CRMRecord[], skipped: SkippedRecord[]) => void;
}

type Stage = "dropzone" | "preview" | "importing";

const BATCH_SIZE = 20;

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

const REQUIRED_HEADERS_NOTE =
  "created_at, name, email, country_code, mobile_without_country_code, company, city, state, country, lead_owner, crm_status, crm_note";

export default function ImportModal({ onClose, onComplete }: Props) {
  const [stage, setStage] = useState<Stage>("dropzone");
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileMeta, setFileMeta] = useState<{ name: string; size: number } | null>(null);
  const [rows, setRows] = useState<Record<string, any>[]>([]);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFile(file: File) {
    setError(null);
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("Please upload a .csv file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("File exceeds the 5MB limit.");
      return;
    }

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (!results.data || results.data.length === 0) {
          setError("Could not find any rows in this CSV.");
          return;
        }
        setRows(results.data as Record<string, any>[]);
        setFileMeta({ name: file.name, size: file.size });
        setStage("preview");
      },
      error: (err) => setError(`Failed to parse CSV: ${err.message}`),
    });
  }

  async function handleUpload() {
    setStage("importing");
    const batches = chunk(rows, BATCH_SIZE);
    setProgress({ current: 0, total: batches.length });

    const allImported: CRMRecord[] = [];
    const allSkipped: SkippedRecord[] = [];

    for (let i = 0; i < batches.length; i++) {
      try {
        const res = await fetch("/api/import", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rows: batches[i] }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Batch failed");
        allImported.push(...(data.imported || []));
        allSkipped.push(...(data.skipped || []));
      } catch (err: any) {
        batches[i].forEach((_, idx) =>
          allSkipped.push({
            row: i * BATCH_SIZE + idx,
            reason: `Batch failed: ${err.message}`,
          })
        );
      }
      setProgress({ current: i + 1, total: batches.length });
    }

    onComplete(allImported, allSkipped);
  }

  const previewColumns = rows.length > 0 ? Object.keys(rows[0]) : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Import Leads via CSV
            </h2>
            <p className="text-sm text-gray-500">
              Upload a CSV file to bulk import leads into your system.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            disabled={stage === "importing"}
          >
            ✕
          </button>
        </div>

        <div className="px-6 py-5">
          {stage === "dropzone" && (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const file = e.dataTransfer.files?.[0];
                if (file) handleFile(file);
              }}
              onClick={() => inputRef.current?.click()}
              className={`cursor-pointer rounded-xl border-2 border-dashed p-10 text-center transition-colors ${
                dragOver
                  ? "border-[#294744] bg-[#294744]/5"
                  : "border-gray-200 hover:border-[#294744]/40"
              }`}
            >
              <input
                ref={inputRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
              />
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[#294744]/10 text-[#294744]">
                ↑
              </div>
              <p className="font-medium text-gray-800">Drop your CSV file here</p>
              <p className="text-sm text-gray-500">or click to browse files</p>
              <p className="mt-3 inline-block rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-500">
                Supported file: .csv (max 5MB)
              </p>
              <p className="mx-auto mt-3 max-w-md text-xs text-gray-400">
                Required headers: {REQUIRED_HEADERS_NOTE}. Template includes default +
                custom CRM fields to reduce upload errors.
              </p>
              <a
                href="/sample-crm-leads.csv"
                download
                onClick={(e) => e.stopPropagation()}
                className="mt-4 inline-block rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-[#294744] hover:bg-gray-50"
              >
                ⬇ Download Sample CSV Template
              </a>
              {error && <p className="mt-3 text-sm font-medium text-red-600">{error}</p>}
            </div>
          )}

          {stage === "preview" && fileMeta && (
            <div>
              <div className="mb-4 flex items-center gap-3 rounded-lg bg-gray-50 px-3 py-2">
                <span className="flex h-8 w-8 items-center justify-center rounded bg-white text-xs font-medium text-[#294744]">
                  CSV
                </span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800">{fileMeta.name}</p>
                  <p className="text-xs text-gray-400">{formatBytes(fileMeta.size)}</p>
                </div>
                <button
                  onClick={() => {
                    setStage("dropzone");
                    setFileMeta(null);
                    setRows([]);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              <div className="max-h-64 overflow-auto rounded-lg border border-gray-100">
                <table className="min-w-full text-xs">
                  <thead className="sticky top-0 bg-gray-50">
                    <tr>
                      {previewColumns.map((col) => (
                        <th
                          key={col}
                          className="whitespace-nowrap px-3 py-2 text-left font-medium uppercase tracking-wide text-gray-500"
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(0, 6).map((row, i) => (
                      <tr key={i} className="border-t border-gray-50">
                        {previewColumns.map((col) => (
                          <td
                            key={col}
                            className="whitespace-nowrap px-3 py-2 text-gray-600"
                          >
                            {String(row[col] ?? "")}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-xs text-gray-400">
                Showing {Math.min(6, rows.length)} of {rows.length} rows
              </p>
            </div>
          )}

          {stage === "importing" && (
            <div className="py-6 text-center">
              <p className="mb-3 font-medium text-gray-800">
                Extracting leads with AI…
              </p>
              <div className="mb-2 h-2 w-full overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-[#294744] transition-all"
                  style={{
                    width: `${
                      progress.total === 0
                        ? 0
                        : Math.round((progress.current / progress.total) * 100)
                    }%`,
                  }}
                />
              </div>
              <p className="text-xs text-gray-400">
                Batch {progress.current} of {progress.total}
              </p>
            </div>
          )}
        </div>

        {stage !== "importing" && (
          <div className="flex justify-end gap-3 border-t border-gray-100 px-6 py-4">
            <button
              onClick={onClose}
              className="rounded-lg border border-gray-200 px-5 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleUpload}
              disabled={stage !== "preview"}
              className="rounded-lg bg-gradient-to-r from-[#ff9466] to-[#ff7a52] px-5 py-2 text-sm font-medium text-white disabled:opacity-40"
            >
              Upload File
            </button>
          </div>
        )}
      </div>
    </div>
  );
}