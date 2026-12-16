"use client";
import { deleteContent } from "../actions";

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
      <button className="textlink admin-danger">Delete</button>
    </form>
  );
}
