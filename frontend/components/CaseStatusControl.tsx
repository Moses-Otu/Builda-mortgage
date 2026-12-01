"use client";

import { type FormEvent, useState } from "react";

import { useSession } from "@/components/session";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldHint, Label, Select, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { postJson } from "@/lib/api";
import {
  CLOSE_EXPLANATION,
  closeBody,
  CLOSURE_REASONS,
  ERASE_AFTER_HOURS,
  REOPEN_EXPLANATION,
  type StatusAction,
  statusActions,
} from "@/lib/approval";
import { problemMessage } from "@/lib/problems";

const REOPEN_CLOSED_EXPLANATION =
  "Reopening stops the case from being deleted and returns it to evidence collection.";

/** The case's status steps (decision V4): adding new evidence to a verified case, closing a
 * case (permanently deleted 24 hours later) and reopening a closed one. Verifying is not here:
 * only approving the profile verifies a case. */
export function CaseStatusControl(props: {
  caseId: string;
  status: string;
  version: number;
  onChanged: () => void;
}) {
  const { caseId, status, version, onChanged } = props;
  const toast = useToast();
  const { session } = useSession();
  const role = session.status === "ready" ? session.firm?.role : null;
  const [busy, setBusy] = useState(false);
  const [reopening, setReopening] = useState<StatusAction | null>(null);
  const [closing, setClosing] = useState(false);

  async function send(body: Record<string, string>, done: string): Promise<boolean> {
    setBusy(true);
    const result = await postJson(`cases/${caseId}/transitions`, body, version);
    setBusy(false);
    if (result.ok) {
      toast("success", done);
      onChanged();
      return true;
    }
    toast("error", problemMessage(result.status, result.problem));
    if (result.status === 409 || result.status === 412) onChanged();
    return false;
  }

  const actions = statusActions(status, role);
  if (actions.length === 0) return null;
  return (
    <>
      {actions.map((a) => (
        <Button
          key={a.to + a.label}
          variant="secondary"
          disabled={busy}
          onClick={() => (a.close ? setClosing(true) : a.reopen ? setReopening(a) : undefined)}
        >
          {a.label}
        </Button>
      ))}
      {reopening && (
        <ReopenDialog
          explanation={status === "closed" ? REOPEN_CLOSED_EXPLANATION : REOPEN_EXPLANATION}
          onClose={() => setReopening(null)}
          onSubmit={async (note) => {
            const done = status === "closed" ? "Reopened. It won't be deleted." : "Reopened. The approval is kept in the version history.";
            if (await send({ to_status: reopening.to, note }, done)) setReopening(null);
          }}
        />
      )}
      {closing && (
        <CloseDialog
          onClose={() => setClosing(false)}
          onSubmit={async (reason, note) => {
            if (await send(closeBody(reason, note), `Case closed. It will be deleted in ${ERASE_AFTER_HOURS} hours unless reopened.`)) setClosing(false);
          }}
        />
      )}
    </>
  );
}

function CloseDialog({ onClose, onSubmit }: { onClose: () => void; onSubmit: (reason: string, note: string) => Promise<void> }) {
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const needsNote = reason === "other";
  const ready = reason !== "" && (!needsNote || note.trim() !== "");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!ready) return;
    setBusy(true);
    await onSubmit(reason, note);
    setBusy(false);
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Close the case</DialogTitle>
            <DialogDescription>Closing ends the work on this case.</DialogDescription>
          </DialogHeader>
          <Alert tone="warning" title={`Deleted permanently after ${ERASE_AFTER_HOURS} hours`}>
            {CLOSE_EXPLANATION}
          </Alert>
          <Label>
            Why is it closing?
            <Select value={reason} onChange={(e) => setReason(e.target.value)} required autoFocus>
              <option value="" disabled>
                Choose a reason
              </option>
              {CLOSURE_REASONS.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.label}
                </option>
              ))}
            </Select>
          </Label>
          <Label>
            Note {needsNote ? "" : "(optional)"}
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} required={needsNote} />
            <FieldHint>Recorded with your name and the time.</FieldHint>
          </Label>
          <DialogFooter>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy || !ready}>
              Close case
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ReopenDialog(props: { explanation: string; onClose: () => void; onSubmit: (note: string) => Promise<void> }) {
  const { explanation, onClose, onSubmit } = props;
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!note.trim()) {
      setError("Say why the case is being reopened.");
      return;
    }
    setBusy(true);
    await onSubmit(note.trim());
    setBusy(false);
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Reopen the case</DialogTitle>
            <DialogDescription>{explanation}</DialogDescription>
          </DialogHeader>
          <Label>
            Why are you reopening it?
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={500}
              required
              autoFocus
              placeholder="e.g. The client sent a later payslip"
            />
            <FieldHint>Recorded with your name and the time. Synthetic data only.</FieldHint>
          </Label>
          {error && <Alert tone="error">{error}</Alert>}
          <DialogFooter>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy || !note.trim()}>
              Reopen
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
