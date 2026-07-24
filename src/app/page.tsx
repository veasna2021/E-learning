import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CourseCard } from "@/components/CourseCard";

export default async function HomePage() {
  const [courses, categories] = await Promise.all([
    prisma.course.findMany({
      where: { published: true },
      include: { instructor: { select: { name: true } }, category: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="flex flex-col gap-12 pb-16">
      <section className="border-b border-black/10 bg-black/[0.02] dark:border-white/10 dark:bg-white/[0.03]">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-16">
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight">
            Learn something new today.
          </h1>
          <p className="max-w-xl text-black/60 dark:text-white/60">
            Courses taught by real instructors, built around hands-on video
            lessons you can learn at your own pace.
          </p>
          <div className="flex gap-3">
            <Link
              href="/courses"
              className="rounded-md bg-black px-5 py-2.5 text-sm font-medium text-white hover:bg-black/80 dark:bg-white dark:text-black dark:hover:bg-white/80"
            >
              Browse courses
            </Link>
            <Link
              href="/signup"
              className="rounded-md border border-black/15 px-5 py-2.5 text-sm font-medium hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
            >
              Become an instructor
            </Link>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="mx-auto flex w-full max-w-6xl flex-wrap gap-2 px-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/courses?category=${category.slug}`}
              className="rounded-full border border-black/15 px-3 py-1 text-sm hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
            >
              {category.name}
            </Link>
          ))}
        </section>
      )}

      <section className="mx-auto w-full max-w-6xl px-4">
        <h2 className="mb-4 text-xl font-bold">New courses</h2>
        {courses.length === 0 ? (
          <p className="text-black/60 dark:text-white/60">
            No published courses yet. Sign up as an instructor to create the first one.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
