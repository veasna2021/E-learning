import { prisma } from "@/lib/prisma";
import { CourseCard } from "@/components/CourseCard";

type SearchParams = Promise<{ q?: string; category?: string; level?: string }>;

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { q, category, level } = await searchParams;

  const where: Record<string, unknown> = { published: true };
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { description: { contains: q } },
    ];
  }
  if (category) {
    where.category = { slug: category };
  }
  if (level) {
    where.level = level;
  }

  const [courses, categories] = await Promise.all([
    prisma.course.findMany({
      where,
      include: {
        instructor: { select: { name: true } },
        category: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10">
      <div>
        <h1 className="text-2xl font-bold">
          {q ? `Results for "${q}"` : "All courses"}
        </h1>
        <p className="text-sm text-black/60 dark:text-white/60">
          {courses.length} course{courses.length === 1 ? "" : "s"}
        </p>
      </div>

      <form className="flex flex-wrap items-center gap-3" action="/courses">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search courses"
          className="rounded-md border border-black/15 bg-transparent px-3 py-1.5 text-sm outline-none focus:border-black/40 dark:border-white/20 dark:focus:border-white/50"
        />
        <select
          name="category"
          defaultValue={category ?? ""}
          className="rounded-md border border-black/15 bg-transparent px-3 py-1.5 text-sm dark:border-white/20"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          name="level"
          defaultValue={level ?? ""}
          className="rounded-md border border-black/15 bg-transparent px-3 py-1.5 text-sm dark:border-white/20"
        >
          <option value="">All levels</option>
          <option value="BEGINNER">Beginner</option>
          <option value="INTERMEDIATE">Intermediate</option>
          <option value="ADVANCED">Advanced</option>
        </select>
        <button
          type="submit"
          className="rounded-md bg-black px-4 py-1.5 text-sm text-white hover:bg-black/80 dark:bg-white dark:text-black dark:hover:bg-white/80"
        >
          Filter
        </button>
      </form>

      {courses.length === 0 ? (
        <p className="text-black/60 dark:text-white/60">No courses match your search.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}
