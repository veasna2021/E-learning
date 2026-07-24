"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Lecture = {
  id: string;
  title: string;
  order: number;
  isPreview: boolean;
  videoPath: string | null;
};

type Section = {
  id: string;
  title: string;
  order: number;
  lectures: Lecture[];
};

export function CurriculumEditor({
  courseId,
  sections,
}: {
  courseId: string;
  sections: Section[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [newLectureTitle, setNewLectureTitle] = useState<Record<string, string>>({});
  const [uploadingLectureId, setUploadingLectureId] = useState<string | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  async function run(action: () => Promise<Response>) {
    setBusy(true);
    setError(null);
    try {
      const res = await action();
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Something went wrong");
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function addSection() {
    if (!newSectionTitle.trim()) return;
    await run(() =>
      fetch(`/api/courses/${courseId}/sections`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newSectionTitle.trim() }),
      })
    );
    setNewSectionTitle("");
  }

  async function renameSection(sectionId: string, title: string) {
    if (!title.trim()) return;
    await run(() =>
      fetch(`/api/sections/${sectionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim() }),
      })
    );
  }

  async function deleteSection(sectionId: string) {
    if (!confirm("Delete this section and all its lectures?")) return;
    await run(() => fetch(`/api/sections/${sectionId}`, { method: "DELETE" }));
  }

  async function addLecture(sectionId: string) {
    const title = newLectureTitle[sectionId]?.trim();
    if (!title) return;
    await run(() =>
      fetch(`/api/sections/${sectionId}/lectures`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      })
    );
    setNewLectureTitle((prev) => ({ ...prev, [sectionId]: "" }));
  }

  async function renameLecture(lectureId: string, title: string) {
    if (!title.trim()) return;
    await run(() =>
      fetch(`/api/lectures/${lectureId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim() }),
      })
    );
  }

  async function togglePreview(lectureId: string, isPreview: boolean) {
    await run(() =>
      fetch(`/api/lectures/${lectureId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPreview }),
      })
    );
  }

  async function deleteLecture(lectureId: string) {
    if (!confirm("Delete this lecture?")) return;
    await run(() => fetch(`/api/lectures/${lectureId}`, { method: "DELETE" }));
  }

  async function uploadVideo(lectureId: string, file: File) {
    setUploadingLectureId(lectureId);
    setError(null);
    const formData = new FormData();
    formData.append("video", file);
    try {
      const res = await fetch(`/api/lectures/${lectureId}/upload`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Upload failed");
        return;
      }
      router.refresh();
    } finally {
      setUploadingLectureId(null);
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-black/10 p-5 dark:border-white/10">
      <h2 className="text-lg font-bold">Curriculum</h2>
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex flex-col gap-4">
        {sections.map((section) => (
          <div key={section.id} className="rounded-md border border-black/10 dark:border-white/10">
            <div className="flex items-center gap-2 border-b border-black/10 bg-black/[0.02] px-3 py-2 dark:border-white/10 dark:bg-white/[0.03]">
              <input
                type="text"
                defaultValue={section.title}
                onBlur={(e) => {
                  if (e.currentTarget.value !== section.title) {
                    renameSection(section.id, e.currentTarget.value);
                  }
                }}
                disabled={busy}
                className="flex-1 bg-transparent px-1 py-0.5 font-medium outline-none focus:rounded focus:ring-1 focus:ring-black/30 dark:focus:ring-white/30"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => deleteSection(section.id)}
                className="text-xs text-red-600 hover:underline disabled:opacity-60"
              >
                Delete section
              </button>
            </div>

            <ul className="divide-y divide-black/5 dark:divide-white/10">
              {section.lectures.map((lecture) => (
                <li key={lecture.id} className="flex flex-wrap items-center gap-3 px-3 py-2">
                  <input
                    type="text"
                    defaultValue={lecture.title}
                    onBlur={(e) => {
                      if (e.currentTarget.value !== lecture.title) {
                        renameLecture(lecture.id, e.currentTarget.value);
                      }
                    }}
                    disabled={busy}
                    className="flex-1 min-w-[10rem] bg-transparent px-1 py-0.5 text-sm outline-none focus:rounded focus:ring-1 focus:ring-black/30 dark:focus:ring-white/30"
                  />

                  <span
                    className={`text-xs ${
                      lecture.videoPath
                        ? "text-green-700 dark:text-green-400"
                        : "text-black/40 dark:text-white/40"
                    }`}
                  >
                    {lecture.videoPath ? "Video uploaded" : "No video"}
                  </span>

                  <label className="flex items-center gap-1 text-xs">
                    <input
                      type="checkbox"
                      checked={lecture.isPreview}
                      disabled={busy}
                      onChange={(e) => togglePreview(lecture.id, e.currentTarget.checked)}
                    />
                    Free preview
                  </label>

                  <input
                    ref={(el) => {
                      fileInputRefs.current[lecture.id] = el;
                    }}
                    type="file"
                    accept="video/mp4,video/webm,video/ogg"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.currentTarget.files?.[0];
                      if (file) uploadVideo(lecture.id, file);
                      e.currentTarget.value = "";
                    }}
                  />
                  <button
                    type="button"
                    disabled={busy || uploadingLectureId === lecture.id}
                    onClick={() => fileInputRefs.current[lecture.id]?.click()}
                    className="rounded border border-black/15 px-2 py-1 text-xs hover:bg-black/5 disabled:opacity-60 dark:border-white/20 dark:hover:bg-white/10"
                  >
                    {uploadingLectureId === lecture.id ? "Uploading..." : "Upload video"}
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => deleteLecture(lecture.id)}
                    className="text-xs text-red-600 hover:underline disabled:opacity-60"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-2 px-3 py-2">
              <input
                type="text"
                placeholder="New lecture title"
                value={newLectureTitle[section.id] ?? ""}
                onChange={(e) =>
                  setNewLectureTitle((prev) => ({ ...prev, [section.id]: e.target.value }))
                }
                className="flex-1 rounded-md border border-black/15 px-2 py-1 text-sm outline-none focus:border-black/40 dark:border-white/20 dark:focus:border-white/50"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => addLecture(section.id)}
                className="rounded-md border border-black/15 px-3 py-1 text-sm hover:bg-black/5 disabled:opacity-60 dark:border-white/20 dark:hover:bg-white/10"
              >
                Add lecture
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 border-t border-black/10 pt-4 dark:border-white/10">
        <input
          type="text"
          placeholder="New section title"
          value={newSectionTitle}
          onChange={(e) => setNewSectionTitle(e.target.value)}
          className="flex-1 rounded-md border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/20 dark:focus:border-white/50"
        />
        <button
          type="button"
          disabled={busy}
          onClick={addSection}
          className="rounded-md bg-black px-4 py-2 text-sm text-white hover:bg-black/80 disabled:opacity-60 dark:bg-white dark:text-black dark:hover:bg-white/80"
        >
          Add section
        </button>
      </div>
    </div>
  );
}
