import {
    CRMRecord,
    CRM_STATUS_VALUES,
    DATA_SOURCE_VALUES,
  } from "./types";
  
  const REQUIRED_KEYS: (keyof CRMRecord)[] = [
    "created_at",
    "name",
    "email",
    "country_code",
    "mobile_without_country_code",
    "company",
    "city",
    "state",
    "country",
    "lead_owner",
    "crm_status",
    "crm_note",
    "data_source",
    "possession_time",
    "description",
  ];
  
  /**
   * Takes whatever the LLM returned for a single record and coerces it into
   * a safe CRMRecord, or returns null if it should be skipped.
   * We don't fully trust the model's enum output — we re-validate here.
   */
  export function sanitizeRecord(raw: any): CRMRecord | null {
    if (!raw || typeof raw !== "object") return null;
  
    const record: any = {};
    for (const key of REQUIRED_KEYS) {
      record[key] = typeof raw[key] === "string" ? raw[key].trim() : "";
    }
  
    // Must have email or mobile, else invalid
    if (!record.email && !record.mobile_without_country_code) {
      return null;
    }
  
    // Enforce enum values
    if (!CRM_STATUS_VALUES.includes(record.crm_status)) {
      record.crm_status = "";
    }
    if (!DATA_SOURCE_VALUES.includes(record.data_source)) {
      record.data_source = "";
    }
  
    // Validate date
    if (record.created_at) {
      const d = new Date(record.created_at);
      if (isNaN(d.getTime())) {
        record.created_at = "";
      }
    }
  
    return record as CRMRecord;
  }