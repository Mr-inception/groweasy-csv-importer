export function buildPrompt(rows: Record<string, any>[]): string {
    return `You are a CRM data-mapping engine for GrowEasy, a real-estate lead management platform.
  
  You receive raw CSV rows (as JSON objects with arbitrary, inconsistent column names) and must map each one into this exact schema:
  
  created_at, name, email, country_code, mobile_without_country_code, company, city, state, country, lead_owner, crm_status, crm_note, data_source, possession_time, description
  
  Rules:
  1. crm_status must be exactly one of: GOOD_LEAD_FOLLOW_UP, DID_NOT_CONNECT, BAD_LEAD, SALE_DONE. If unclear, use "".
  2. data_source must be exactly one of: leads_on_demand, meridian_tower, eden_park, varah_swamy, sarjapur_plots. If no confident match, use "".
  3. created_at must be a valid date string parseable by JavaScript's Date constructor (prefer ISO "YYYY-MM-DD HH:mm:ss"). If missing or unparseable, use "".
  4. If a row has multiple emails, use the first as "email" and append the rest into crm_note as "Additional email: ...".
  5. If a row has multiple phone numbers, use the first as mobile_without_country_code and append the rest into crm_note as "Additional phone: ...".
  6. country_code should be a "+" prefixed dialing code (e.g. "+91") if determinable, else "".
  7. Put any remarks, follow-up notes, or extra info that doesn't fit another field into crm_note.
  8. If a row has NEITHER an email NOR a phone number anywhere in it, exclude it from "imported" and instead add it to "skipped" with the original zero-based row index (matching its position in the input array) and a short reason.
  9. Never invent data that isn't present or reasonably inferable from the row.
  10. Every field must be a string (use "" for unknown, never null).
  
  Input rows (JSON array, index = position in this array):
  ${JSON.stringify(rows, null, 0)}
  
  Return ONLY valid JSON matching this exact shape, nothing else — no markdown fences, no prose:
  {"imported": [ { "created_at": "", "name": "", "email": "", "country_code": "", "mobile_without_country_code": "", "company": "", "city": "", "state": "", "country": "", "lead_owner": "", "crm_status": "", "crm_note": "", "data_source": "", "possession_time": "", "description": "" } ], "skipped": [ { "row": 0, "reason": "" } ] }`;
  }