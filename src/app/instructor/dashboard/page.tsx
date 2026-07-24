import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function formatPrice(price: number) {
  if (price === 0) return "Free";
  return `$${(price / 100).toFixed(2)}`;
}

export default async function InstructorDashboardPage() {
  const session = await auth();
  const courses = await prisma.course.findMany({
    where: { instructorId: session!.user.id },
    include: { _count: { select: { enrollments: true, sections: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Your courses</h1>
        <Link
          href="/instructor/courses/new"
          className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-black/80 dark:bg-white dark:text-black dark:hover:bg-white/80"
        >
          New course
        </Link>
      </div>

      {courses.length === 0 ? (
        <p className="text-black/60 dark:text-white/60">
          You haven&apos;t created any courses yet.
        </p>
      ) : (
        <div className="flex flex-col divide-y divide-black/10 rounded-lg border border-black/10 dark:divide-white/10 dark:border-white/10">
          {courses.map((course) => (
            <Link
              key={course.id}
              href={`/instructor/courses/${course.id}/edit`}
              className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
            >
              <div>
                <p className="font-medium">{course.title}</p>
                <p className="text-sm text-black/60 dark:text-white/60">
                  {course._count.sections} sections &middot; {course._count.enrollments}{" "}
                  students &middot; {formatPrice(course.price)}
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  course.published
                    ? "bg-green-500/15 text-green-700 dark:text-green-400"
                    : "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                }`}
              >
                {course.published ? "Published" : "Draft"}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
