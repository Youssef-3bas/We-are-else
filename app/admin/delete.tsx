"use client";
import { deleteContent } from "../actions";
import SubmitButton from "./submit-button";

export default function DeleteButton({
  type,
  id,
  title,
}: {
  type: "project" | "article";
  id: number;
  title: string;
}) {
  return (
    <form
      action={deleteContent}
      onSubmit={(event) => {
        if (
          !window.confirm(
            `Delete “${title}” permanently? This cannot be undone.`,
          )
        )
          event.preventDefault();
      }}
    >
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="id" value={id} />
      <SubmitButton className="textlink admin-danger" pendingLabel="Deleting…">
        Delete
      </SubmitButton>
    </form>
  );
}
