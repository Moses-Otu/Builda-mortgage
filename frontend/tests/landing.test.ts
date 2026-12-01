import { existsSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { DEMO_EMAIL, PRIVACY, PRIVACY_UPDATED, STAGES, STEPS } from "@/lib/landing";

describe("landing page", () => {
  it("names the six journey stages in order", () => {
    expect(STAGES).toEqual(["Applicant", "Payslips", "Bank statements", "Profile", "Assessment", "Decision"]);
  });

  it("only shows screenshots that ship with the app", () => {
    for (const s of STEPS) {
      expect(existsSync(path.join(__dirname, "..", "public", s.image)), s.image).toBe(true);
      expect(s.alt.length).toBeGreaterThan(10);
    }
    expect(existsSync(path.join(__dirname, "..", "public", "landing", "ceda-demo.mp4"))).toBe(true);
  });

  it("sends demo requests to the right address", () => {
    expect(DEMO_EMAIL).toBe("azeez@jadasquad.com");
  });

  it("keeps the data protection notice to the agreed headings and facts", () => {
    expect(PRIVACY.map((p) => p.term)).toEqual(["Who we are", "What we collect", "Who else handles it", "How long we keep it", "Your rights"]);
    const all = JSON.stringify(PRIVACY);
    expect(all).toContain(DEMO_EMAIL);
    expect(all).toContain("ico.org.uk");
    expect(all).toContain("24 hours after it is closed");
    expect(all).toContain("outside the UK");
    // Providers are described by role, never named; and no "pilot" wording.
    for (const word of ["OpenAI", "Vercel", "Railway", "Google", "Microsoft", "pilot", "Pilot"]) expect(all).not.toContain(word);
    expect(PRIVACY_UPDATED).toMatch(/^\d{1,2} \w+ \d{4}$/);
  });
});
