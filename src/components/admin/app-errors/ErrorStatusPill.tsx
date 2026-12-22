import { errorStatusTone, toneChip } from "../activity/activityStyles";
import { ERROR_ISSUE_STATUS_LABELS, type AdminErrorIssue } from "./app-errors-queries";

/** Color layer: status pill (open red, resolved green, ignored gray, reopened amber). */
export function ErrorStatusPill({ issue }: { issue: Pick<AdminErrorIssue, "status" | "reopened"> }) {
  return (
    <span className={toneChip(errorStatusTone(issue.status, issue.reopened))}>
      {issue.reopened ? "Reabierto" : ERROR_ISSUE_STATUS_LABELS[issue.status]}
    </span>
  );
}
