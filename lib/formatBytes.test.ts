import { describe, it, expect } from "vitest";
import { formatBytes } from "./formatBytes";

describe("formatBytes", () => {
  it("formats bytes under 1KB", () => {
    expect(formatBytes(500)).toBe("500 B");
  });

  it("formats KB range", () => {
    expect(formatBytes(2048)).toBe("2.00 KB");
  });

  it("formats MB range", () => {
    expect(formatBytes(5 * 1024 * 1024)).toBe("5.00 MB");
  });
});