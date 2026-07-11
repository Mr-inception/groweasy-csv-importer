import { describe, it, expect } from "vitest";
import { sanitizeRecord } from "./validators";

describe("sanitizeRecord", () => {
  it("accepts a valid record with email and mobile", () => {
    const result = sanitizeRecord({
      created_at: "2026-05-13 14:20:48",
      name: "John Doe",
      email: "john@example.com",
      country_code: "+91",
      mobile_without_country_code: "9876543210",
      company: "GrowEasy",
      city: "Mumbai",
      state: "Maharashtra",
      country: "India",
      lead_owner: "test@gmail.com",
      crm_status: "GOOD_LEAD_FOLLOW_UP",
      crm_note: "",
      data_source: "",
      possession_time: "",
      description: "",
    });
    expect(result).not.toBeNull();
    expect(result?.name).toBe("John Doe");
    expect(result?.crm_status).toBe("GOOD_LEAD_FOLLOW_UP");
  });

  it("returns null when both email and mobile are missing", () => {
    const result = sanitizeRecord({
      name: "No Contact",
      email: "",
      mobile_without_country_code: "",
    });
    expect(result).toBeNull();
  });

  it("accepts a record with only mobile, no email", () => {
    const result = sanitizeRecord({
      name: "Mobile Only",
      email: "",
      mobile_without_country_code: "9999999999",
    });
    expect(result).not.toBeNull();
  });

  it("blanks out an invalid crm_status instead of keeping it", () => {
    const result = sanitizeRecord({
      name: "Bad Status",
      email: "a@b.com",
      crm_status: "NOT_A_REAL_STATUS",
    });
    expect(result?.crm_status).toBe("");
  });

  it("blanks out an invalid data_source", () => {
    const result = sanitizeRecord({
      name: "Bad Source",
      email: "a@b.com",
      data_source: "some_random_project",
    });
    expect(result?.data_source).toBe("");
  });

  it("blanks out an unparseable created_at date", () => {
    const result = sanitizeRecord({
      name: "Bad Date",
      email: "a@b.com",
      created_at: "not-a-date",
    });
    expect(result?.created_at).toBe("");
  });

  it("keeps a valid created_at date", () => {
    const result = sanitizeRecord({
      name: "Good Date",
      email: "a@b.com",
      created_at: "2026-05-13 14:20:48",
    });
    expect(result?.created_at).toBe("2026-05-13 14:20:48");
  });

  it("returns null for non-object input", () => {
    expect(sanitizeRecord(null)).toBeNull();
    expect(sanitizeRecord(undefined)).toBeNull();
    expect(sanitizeRecord("a string")).toBeNull();
  });
});