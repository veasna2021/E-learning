import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function DashboardPage() {
  const session = await auth();

  const enrollments = await prisma.enrollment.findMany({
    where: { userId: session!.user.id },
    include: {
      course: {
        include: {
          instructor: { select: { name: true } },
          sections: { include: { lectures: { select: { id: true } } } },
        },
      },
      progress: true,
    },
    orderBy: { enrolledAt: "desc" },
  });

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10">
      <h1 className="text-2xl font-bold">My learning</h1>

      {enrollments.length === 0 ? (
        <p className="text-black/60 dark:text-white/60">
          You haven&apos;t enrolled in any courses yet.{" "}
          <Link href="/courses" className="underline">
            Browse courses
          </Link>
          .
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {enrollments.map((enrollment) => {
            const totalLectures = enrollment.course.sections.reduce(
              (sum, s) => sum + s.lectures.length,
              0
            );
            const completedLectures = enrollment.progress.filter((p) => p.completed).length;
            const percent =
              totalLectures === 0 ? 0 : Math.round((completedLectures / totalLectures) * 100);

            return (
              <Link
                key={enrollment.id}
                href={`/learn/${enrollment.course.slug}`}
                className="flex flex-col gap-2 rounded-lg border border-black/10 p-4 hover:shadow-md dark:border-white/10"
              >
                <h3 className="font-semibold">{enrollment.course.title}</h3>
                <p className="text-sm text-black/60 dark:text-white/60">
                  {enrollment.course.instructor.name}
                </p>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                  <div
                    className="h-full bg-black dark:bg-white"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <p className="text-xs text-black/50 dark:text-white/50">
                  {completedLectures} / {totalLectures} lectures &middot; {percent}%
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
