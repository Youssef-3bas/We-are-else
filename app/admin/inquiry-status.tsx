"use client";
import { update } from "../actions";
import SubmitButton from "./submit-button";

export default function InquiryStatusForm({
  id,
  email,
  status,
  type,
}: {
  id: string;
  email: string;
  status: string;
  type: string;
}) {
  return (
    <form
      action={update}
      className="admin-status-form"
      onSubmit={(event) => {
        const next = new FormData(event.currentTarget).get("status");
        if (
          next === "Delete" &&
          !window.confirm(
            `Delete inquiry from “${email}” permanently? This cannot be undone.`,
          )
        )
          event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <label>
        Status
        <select name="status" defaultValue={status}>
          {[
            "New",
            "Contacted",
            ...(type === "call" ? ["Confirmed"] : []),
            "Closed",
            "Delete",
          ].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      <SubmitButton className="btn" pendingLabel="Updating…">
        Update
      </SubmitButton>
    </form>
  );
}
