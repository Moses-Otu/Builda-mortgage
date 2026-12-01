#!/usr/bin/env bash
# Erase closed cases once the retention period has passed, on a schedule, for as long as the
# container runs. Started by start-combined.sh, which hands it the owner-role database URL
# (only this process gets it: the API and worker run as the runtime role).
#
#   MEIP_RETENTION_DAYS_AFTER_CLOSURE  days after closing before a case is erased (1 = 24 hours)
#   MEIP_RETENTION_SWEEP_SECONDS       how often to check (default 600: erased within 10 minutes
#                                      of becoming due)
#
# Each run is `meip-admin retention-sweep --apply`: one transaction per case, every erasure
# recorded in the audit log as operator "retention-schedule". A failed run is reported and
# retried on the next one; it never stops the container.
set -uo pipefail

days="${MEIP_RETENTION_DAYS_AFTER_CLOSURE:?MEIP_RETENTION_DAYS_AFTER_CLOSURE must be set}"
every="${MEIP_RETENTION_SWEEP_SECONDS:-600}"
: "${MEIP_MIGRATIONS_DATABASE_URL:?the owner-role database URL must be set}"

if ! [[ "${days}" =~ ^[0-9]+$ && "${every}" =~ ^[0-9]+$ && "${every}" -ge 1 ]]; then
  echo "retention: MEIP_RETENTION_DAYS_AFTER_CLOSURE and MEIP_RETENTION_SWEEP_SECONDS must be whole numbers" >&2
  exit 2
fi

echo "retention: erasing cases closed more than ${days} day(s) ago, checking every ${every}s" >&2
while true; do
  if ! meip-admin retention-sweep --days-after-closure "${days}" --apply --operator retention-schedule; then
    echo "retention: this run failed; it will be retried in ${every}s" >&2
  fi
  [[ "${MEIP_RETENTION_ONCE:-}" == "1" ]] && exit 0
  sleep "${every}"
done
