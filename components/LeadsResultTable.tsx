"use client";

import { useState } from "react";
import { List, type RowComponentProps } from "react-window";
import { CRMRecord, SkippedRecord } from "@/lib/types";

interface Props {
  leads: CRMRecord[];
  skipped: SkippedRecord[];
}

const STATUS_STYLES: Record<string, string> = {
  SALE_DONE: "bg-blue-100 text-blue-700",
  GOOD_LEAD_FOLLOW_UP: "bg-green-100 text-green-700",
  DID_NOT_CONNECT: "bg-gray-100 text-gray-600",
  BAD_LEAD: "bg-red-100 text-red-600",
  "": "bg-gray-100 text-gray-400",
};

const STATUS_LABELS: Record<string, string> = {
  SALE_DONE: "Sale Done",
  GOOD_LEAD_FOLLOW_UP: "Good Lead",
  DID_NOT_CONNECT: "Not Dialed",
  BAD_LEAD: "Bad Lead",
  "": "—",
};

const PAGE_SIZE = 8;
const VIRTUALIZE_THRESHOLD = 100;
const ROW_HEIGHT = 52;

const GRID_COLS =
  "grid grid-cols-[1.2fr_1.6fr_1.2fr_1.3fr_1fr_1fr_0.7fr_0.7fr] items-center gap-2 min-w-[900px]";

function LeadRowContent({ lead }: { lead: CRMRecord }) {
  return (
    <div className={`${GRID_COLS} border-b border-gray-50 px-6 py-3 text-sm hover:bg-gray-50/50`}>
      <span className="truncate text-gray-800">{lead.name || "—"}</span>
      <span className="truncate text-gray-600">{lead.email || "—"}</span>
      <span className="truncate text-gray-600">
        {lead.country_code} {lead.mobile_without_country_code}
      </span>
      <span className="truncate text-gray-500">
        {lead.created_at
          ? new Date(lead.created_at).toLocaleString("en-IN", {
              month: "short",
              day: "numeric",
              year: "numeric",
              hour: "numeric",
              minute: "2-digit",
            })
          : "—"}
      </span>
      <span className="truncate text-gray-600">{lead.company || "—"}</span>
      <span>
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            STATUS_STYLES[lead.crm_status] || STATUS_STYLES[""]
          }`}
        >
          {STATUS_LABELS[lead.crm_status] || "—"}
        </span>
      </span>
      <span className="text-gray-400">—</span>
      <span className="text-[#294744]">More ›</span>
    </div>
  );
}

function LeadRow({ index, style, leads }: RowComponentProps<{ leads: CRMRecord[] }>) {
  return (
    <div style={style}>
      <LeadRowContent lead={leads[index]} />
    </div>
  );
}

export default function LeadsResultTable({ leads, skipped }: Props) {
  const [tab, setTab] = useState<"imported" | "skipped">("imported");
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const filtered = leads.filter(
    (l) =>
      l.email.toLowerCase().includes(query.toLowerCase()) ||
      l.mobile_without_country_code.includes(query)
  );

  const useVirtual = filtered.length > VIRTUALIZE_THRESHOLD;
  const shown = useVirtual ? filtered : filtered.slice(0, visible);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white">
      <div className="flex flex-col gap-3 border-b border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setTab("imported")}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              tab === "imported"
                ? "bg-[#294744] text-white"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            Imported ({leads.length})
          </button>
          <button
            onClick={() => setTab("skipped")}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              tab === "skipped"
                ? "bg-[#294744] text-white"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            Skipped ({skipped.length})
          </button>
        </div>
        {tab === "imported" && (
          <div className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2">
            <span className="text-gray-400">🔍</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter email or phone number..."
              className="w-full text-sm outline-none sm:w-56"
            />
          </div>
        )}
      </div>

      {tab === "imported" ? (
        <div className="overflow-x-auto">
          <div className={`${GRID_COLS} border-b border-gray-100 px-6 py-3 text-xs uppercase tracking-wide text-gray-400`}>
            <span>Lead Name</span>
            <span>Email</span>
            <span>Contact</span>
            <span>Date Created</span>
            <span>Company</span>
            <span>Status</span>
            <span>Quality</span>
            <span>Actions</span>
          </div>

          {useVirtual ? (
            <List
              rowComponent={LeadRow}
              rowCount={filtered.length}
              rowHeight={ROW_HEIGHT}
              rowProps={{ leads: filtered }}
              style={{ height: 520, width: "100%" }}
            />
          ) : (
            <div>
              {shown.map((lead, i) => (
                <LeadRowContent key={i} lead={lead} />
              ))}
            </div>
          )}

          {!useVirtual && visible < filtered.length && (
            <div className="border-t border-gray-100 py-4 text-center">
              <button
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="text-sm font-medium text-[#294744] hover:underline"
              >
                Load more
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          {skipped.length === 0 ? (
            <div className="py-12 text-center text-sm text-gray-400">
              No rows were skipped — everything imported cleanly.
            </div>
          ) : (
            <table className="min-w-[500px] w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left text-xs uppercase tracking-wide text-gray-400">
                  <th className="px-6 py-3 font-medium">Row #</th>
                  <th className="px-6 py-3 font-medium">Reason</th>
                </tr>
              </thead>
              <tbody>
                {skipped.map((s, i) => (
                  <tr key={i} className="border-b border-gray-50">
                    <td className="px-6 py-3 text-gray-600">{s.row}</td>
                    <td className="px-6 py-3 text-gray-600">{s.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}