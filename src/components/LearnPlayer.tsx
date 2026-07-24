"use client";

import { useMemo, useState } from "react";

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

export function LearnPlayer({
  courseTitle,
  sections,
  initialProgress,
  initialLectureId,
}: {
  courseTitle: string;
  sections: Section[];
  initialProgress: Record<string, boolean>;
  initialLectureId: string | null;
}) {
  const [selectedLectureId, setSelectedLectureId] = useState(initialLectureId);
  const [progress, setProgress] = useState(initialProgress);
  const [marking, setMarking] = useState(false);

  const allLectures = useMemo(
    () => sections.flatMap((s) => s.lectures),
    [sections]
  );
  const selectedLecture = allLectures.find((l) => l.id === selectedLectureId) ?? null;

  const totalLectures = allLectures.length;
  const completedCount = allLectures.filter((l) => progress[l.id]).length;

  async function markComplete(lectureId: string, completed: boolean) {
    setMarking(true);
    setProgress((prev) => ({ ...prev, [lectureId]: completed }));
    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lectureId, completed }),
      });
    } finally {
      setMarking(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-[1fr_320px]">
      <div className="flex flex-col gap-4">
        <div className="aspect-video overflow-hidden rounded-lg bg-black">
          {selectedLecture?.videoPath ? (
            <video
              key={selectedLecture.id}
              src={`/api/stream/${selectedLecture.id}`}
              controls
              className="h-full w-full"
              onEnded={() => markComplete(selectedLecture.id, true)}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-white/60">
              {selectedLecture ? "Video not uploaded yet" : "Select a lecture to begin"}
            </div>
          )}
        </div>

        {selectedLecture && (
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold">{selectedLecture.title}</h1>
            <button
              type="button"
              disabled={marking}
              onClick={() =>
                markComplete(selectedLecture.id, !progress[selectedLecture.id])
              }
              className={`rounded-md border px-3 py-1.5 text-sm font-medium disabled:opacity-60 ${
                progress[selectedLecture.id]
                  ? "border-green-600/30 bg-green-500/15 text-green-700 dark:text-green-400"
                  : "border-black/15 hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
              }`}
            >
              {progress[selectedLecture.id] ? "Completed" : "Mark as complete"}
            </button>
          </div>
        )}

        <h2 className="text-lg font-semibold">{courseTitle}</h2>
      </div>

      <aside className="flex flex-col gap-3">
        <div className="rounded-md border border-black/10 p-3 text-sm dark:border-white/10">
          <p className="font-medium">
            {completedCount} / {totalLectures} lectures complete
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
            <div
              className="h-full bg-black dark:bg-white"
              style={{
                width: `${totalLectures === 0 ? 0 : Math.round((completedCount / totalLectures) * 100)}%`,
              }}
            />
          </div>
        </div>

        <div className="flex flex-col divide-y divide-black/10 rounded-md border border-black/10 dark:divide-white/10 dark:border-white/10">
          {sections.map((section) => (
            <div key={section.id}>
              <p className="bg-black/[0.02] px-3 py-2 text-sm font-medium dark:bg-white/[0.03]">
                {section.title}
              </p>
              <ul>
                {section.lectures.map((lecture) => (
                  <li key={lecture.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedLectureId(lecture.id)}
                      className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10 ${
                        lecture.id === selectedLectureId
                          ? "bg-black/5 font-medium dark:bg-white/10"
                          : ""
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 flex-none items-center justify-center rounded-full border text-[10px] ${
                          progress[lecture.id]
                            ? "border-green-600 bg-green-600 text-white"
                            : "border-black/30 dark:border-white/30"
                        }`}
                      >
                        {progress[lecture.id] ? "✓" : ""}
                      </span>
                      <span className="line-clamp-2">{lecture.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
