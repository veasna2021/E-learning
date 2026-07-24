"use client";

import { useActionState } from "react";
import { createCourseAction } from "./actions";

export function NewCourseForm({
  categories,
}: {
  categories: { id: string; name: string }[];
}) {
  const [error, formAction, pending] = useActionState(createCourseAction, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm">
        Title
        <input
          type="text"
          name="title"
          required
          minLength={3}
          className="rounded-md border border-black/15 px-3 py-2 outline-none focus:border-black/40 dark:border-white/20 dark:focus:border-white/50"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Description
        <textarea
          name="description"
          required
          minLength={10}
          rows={5}
          className="rounded-md border border-black/15 px-3 py-2 outline-none focus:border-black/40 dark:border-white/20 dark:focus:border-white/50"
        />
      </label>

      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-1 text-sm">
          Level
          <select
            name="level"
            defaultValue="BEGINNER"
            className="rounded-md border border-black/15 px-3 py-2 dark:border-white/20"
          >
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Category
          <select
            name="categoryId"
            defaultValue=""
            className="rounded-md border border-black/15 px-3 py-2 dark:border-white/20"
          >
            <option value="">None</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="flex flex-col gap-1 text-sm">
        Price (USD, 0 for free)
        <input
          type="number"
          name="price"
          min={0}
          step="0.01"
          defaultValue={0}
          className="rounded-md border border-black/15 px-3 py-2 outline-none focus:border-black/40 dark:border-white/20 dark:focus:border-white/50"
        />
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-black px-4 py-2 text-white hover:bg-black/80 disabled:opacity-60 dark:bg-white dark:text-black dark:hover:bg-white/80"
      >
        {pending ? "Creating..." : "Create course"}
      </button>
    </form>
  );
}
