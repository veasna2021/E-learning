"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Course = {
  id: string;
  title: string;
  description: string;
  price: number;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  categoryId: string | null;
  thumbnailUrl: string | null;
  published: boolean;
};

export function CourseSettingsForm({
  course,
  categories,
}: {
  course: Course;
  categories: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    const formData = new FormData(e.currentTarget);
    const payload = {
      title: String(formData.get("title")),
      description: String(formData.get("description")),
      level: String(formData.get("level")),
      categoryId: (formData.get("categoryId") as string) || null,
      thumbnailUrl: (formData.get("thumbnailUrl") as string) || null,
      price: Math.round(Number(formData.get("price")) * 100),
    };

    const res = await fetch(`/api/courses/${course.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Failed to save changes");
      return;
    }
    setMessage("Saved");
    router.refresh();
  }

  async function togglePublished() {
    setSaving(true);
    setError(null);
    const res = await fetch(`/api/courses/${course.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !course.published }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Failed to update");
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-black/10 p-5 dark:border-white/10">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Course settings</h2>
        <button
          type="button"
          onClick={togglePublished}
          disabled={saving}
          className={`rounded-full px-3 py-1 text-xs font-medium disabled:opacity-60 ${
            course.published
              ? "bg-green-500/15 text-green-700 dark:text-green-400"
              : "bg-amber-500/15 text-amber-700 dark:text-amber-400"
          }`}
        >
          {course.published ? "Published (click to unpublish)" : "Draft (click to publish)"}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          Title
          <input
            type="text"
            name="title"
            defaultValue={course.title}
            required
            minLength={3}
            className="rounded-md border border-black/15 px-3 py-2 outline-none focus:border-black/40 dark:border-white/20 dark:focus:border-white/50"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Description
          <textarea
            name="description"
            defaultValue={course.description}
            required
            minLength={10}
            rows={4}
            className="rounded-md border border-black/15 px-3 py-2 outline-none focus:border-black/40 dark:border-white/20 dark:focus:border-white/50"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Thumbnail URL
          <input
            type="url"
            name="thumbnailUrl"
            defaultValue={course.thumbnailUrl ?? ""}
            placeholder="https://..."
            className="rounded-md border border-black/15 px-3 py-2 outline-none focus:border-black/40 dark:border-white/20 dark:focus:border-white/50"
          />
        </label>

        <div className="grid grid-cols-3 gap-4">
          <label className="flex flex-col gap-1 text-sm">
            Level
            <select
              name="level"
              defaultValue={course.level}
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
              defaultValue={course.categoryId ?? ""}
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

          <label className="flex flex-col gap-1 text-sm">
            Price (USD)
            <input
              type="number"
              name="price"
              min={0}
              step="0.01"
              defaultValue={(course.price / 100).toFixed(2)}
              className="rounded-md border border-black/15 px-3 py-2 outline-none focus:border-black/40 dark:border-white/20 dark:focus:border-white/50"
            />
          </label>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {message && <p className="text-sm text-green-600">{message}</p>}

        <button
          type="submit"
          disabled={saving}
          className="w-fit rounded-md bg-black px-4 py-2 text-sm text-white hover:bg-black/80 disabled:opacity-60 dark:bg-white dark:text-black dark:hover:bg-white/80"
        >
          {saving ? "Saving..." : "Save changes"}
        </button>
      </form>
    </div>
  );
}
