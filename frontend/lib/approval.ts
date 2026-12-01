// Profile approval (Stage 3-B): case status actions, readiness wording, the approve request
// and approval wording. Display only: the server decides readiness, checks the fingerprint and
// supplies the attestation text; nothing here is a second source of those rules.

import { API } from "./api";
import { formatDate } from "./labels";
import type { ApprovalStatus, Readiness } from "./types";

export interface StatusAction {
  to: "collecting_evidence" | "in_review" | "closed";
  label: string;
  /** Reopening a verified or closed case needs a reason; from verified it supersedes the approval. */
  reopen: boolean;
  /** Closing needs a reason, and starts the countdown to permanent deletion. */
  close?: boolean;
}

/** Closed cases are permanently erased this long after closing (the server's retention job
 * runs with MEIP_RETENTION_DAYS_AFTER_CLOSURE=1; keep the two in step). */
export const ERASE_AFTER_HOURS = 24;

const CLOSE: StatusAction = { to: "closed", label: "Close case…", reopen: false, close: true };

/** The status changes the screens offer (decision V4). Verifying is never a status change:
 * only approving the profile verifies a case. Closing and reopening need the case-close
 * permission (advisers and firm admins); the server checks it again. */
export function statusActions(status: string, role?: string | null): StatusAction[] {
  if (!canClose(role)) return [];
  // Guided journey: evidence collection starts with the first upload and approving the profile
  // verifies the case. A verified case can take new evidence (a reopen, with a reason).
  if (status === "verified") return [{ to: "collecting_evidence", label: "Add new evidence…", reopen: true }, CLOSE];
  if (status === "closed") return [{ to: "collecting_evidence", label: "Reopen case…", reopen: true }];
  return [CLOSE];
}

export const CLOSE_ROLES = new Set(["firm_admin", "adviser"]);

export function canClose(role: string | null | undefined): boolean {
  return role !== null && role !== undefined && CLOSE_ROLES.has(role);
}

/** Why a case is closed: the server's closure reasons, in the words shown. */
export const CLOSURE_REASONS: { code: string; label: string }[] = [
  { code: "completed", label: "Completed" },
  { code: "not_proceeding", label: "Client not proceeding" },
  { code: "declined_by_lender", label: "Declined by the lender" },
  { code: "withdrawn_by_firm", label: "Withdrawn by the firm" },
  { code: "duplicate", label: "Duplicate case" },
  { code: "other", label: "Other (say why)" },
];

export const CLOSE_EXPLANATION =
  `Closing a case permanently deletes it ${ERASE_AFTER_HOURS} hours later: the applicants, uploaded documents and the figures read from them, the profile, assessments and decisions. Reopen it before then to keep it. A record that the case existed and was erased is kept, without names or figures.`;

/** The close request: a note is required only for "other". */
export function closeBody(reason: string, note: string): Record<string, string> {
  const body: Record<string, string> = { to_status: "closed", closure_reason: reason };
  if (note.trim()) body.note = note.trim();
  return body;
}

/** "Deleted after 3 Dec 2026, 14:05": when a case closed at `closedAt` becomes due. */
export function erasureDue(closedAt: string): Date {
  return new Date(new Date(closedAt).getTime() + ERASE_AFTER_HOURS * 3600 * 1000);
}

export const REOPEN_EXPLANATION =
  "Adding new evidence reopens the case and supersedes the current approval. The approval and the assessments stay in the version history, unchanged; approving again starts a new assessment version.";

export const APPROVE_ROLES = new Set(["firm_admin", "adviser"]);

export function canApprove(role: string | null | undefined): boolean {
  return role !== null && role !== undefined && APPROVE_ROLES.has(role);
}

/** "Approved, version 2, by Alex Broker on 20 Nov 2026". */
export function approvalBanner(a: ApprovalStatus): string | null {
  if (a.status !== "approved" || !a.version) return null;
  const who = a.approved_by?.name ? ` by ${a.approved_by.name}` : "";
  const when = a.approved_at ? ` on ${formatDate(a.approved_at.slice(0, 10))}` : "";
  return `Approved, version ${a.version}${who ? `,${who}` : ""}${when}`;
}

export function approvalSummary(a: ApprovalStatus): string {
  if (a.status === "approved") return approvalBanner(a) ?? "Approved";
  const last = a.superseded?.[0];
  return last ? `Not approved (version ${last.version} superseded on reopening)` : "Not approved";
}

export interface ApproveBody {
  fingerprint: string;
  attestation_version: string;
  confirmed: true;
  note?: string;
}

/** The request sends the fingerprint the screen loaded with and only the attestation's
 * version: the server supplies and stores the wording. */
export function approveBody(fingerprint: string, readiness: Readiness, note: string): ApproveBody {
  const body: ApproveBody = { fingerprint, attestation_version: readiness.attestation.version, confirmed: true };
  if (note.trim()) body.note = note.trim();
  return body;
}

/** Where a blocker's guidance points. */
export function blockerLink(caseId: string, code: string, ids: string[]): { href: string; label: string } | null {
  if (code === "documents_outstanding" && ids[0]) return { href: `/cases/${caseId}/documents/${ids[0]}`, label: "Open the first one" };
  if (code === "discrepancies_unacknowledged") return { href: `/cases/${caseId}`, label: "Open the checks" };
  if (code === "case_not_open") return { href: `/cases/${caseId}`, label: "Go to the case" };
  return null;
}

/** The evidence pack for one approval (Stage 3-C): a ZIP built only from that approval. */
export function packHref(caseId: string, approvalId: string): string {
  return `${API}/cases/${caseId}/profile/approvals/${approvalId}/pack`;
}
