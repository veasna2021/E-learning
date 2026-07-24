import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { EnrollButton } from "@/components/EnrollButton";

function formatPrice(price: number) {
  if (price === 0) return "Free";
  return `$${(price / 100).toFixed(2)}`;
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      instructor: { select: { id: true, name: true, bio: true } },
      category: { select: { name: true } },
      sections: {
        orderBy: { order: "asc" },
        include: { lectures: { orderBy: { order: "asc" } } },
      },
    },
  });

  const session = await auth();
  const isOwner = session?.user?.id === course?.instructorId;

  if (!course || (!course.published && !isOwner)) {
    notFound();
  }

  const enrollment = session?.user
    ? await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId: session.user.id, courseId: course.id } },
      })
    : null;

  const totalLectures = course.sections.reduce((sum, s) => sum + s.lectures.length, 0);

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-10 lg:grid-cols-[1fr_320px]">
      <div className="flex flex-col gap-6">
        {!course.published && (
          <p className="rounded-md border border-amber-400/50 bg-amber-400/10 px-3 py-2 text-sm">
            This course is unpublished — only you can see it.
          </p>
        )}

        <div>
          {course.category && (
            <p className="text-sm text-black/50 dark:text-white/50">{course.category.name}</p>
          )}
          <h1 className="text-3xl font-bold">{course.title}</h1>
          <p className="mt-2 text-black/70 dark:text-white/70">{course.description}</p>
          <p className="mt-3 text-sm text-black/60 dark:text-white/60">
            Created by <span className="font-medium">{course.instructor.name}</span> &middot;{" "}
            {course.sections.length} sections &middot; {totalLectures} lectures &middot;{" "}
            {course.level.charAt(0) + course.level.slice(1).toLowerCase()}
          </p>
        </div>

        <div>
          <h2 className="mb-3 text-xl font-bold">Curriculum</h2>
          <div className="flex flex-col gap-3">
            {course.sections.map((section) => (
              <div key={section.id} className="rounded-md border border-black/10 dark:border-white/10">
                <div className="border-b border-black/10 bg-black/[0.02] px-4 py-2 font-medium dark:border-white/10 dark:bg-white/[0.03]">
                  {section.title}
                </div>
                <ul className="divide-y divide-black/5 dark:divide-white/10">
                  {section.lectures.map((lecture) => (
                    <li key={lecture.id} className="flex items-center justify-between px-4 py-2 text-sm">
                      <span>{lecture.title}</span>
                      {lecture.isPreview && (
                        <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                          Preview
                        </span>
                      )}
                    </li>
                  ))}
                  {section.lectures.length === 0 && (
                    <li className="px-4 py-2 text-sm text-black/50 dark:text-white/50">
                      No lectures yet.
                    </li>
                  )}
                </ul>
              </div>
            ))}
            {course.sections.length === 0 && (
              <p className="text-black/60 dark:text-white/60">Curriculum coming soon.</p>
            )}
          </div>
        </div>

        {course.instructor.bio && (
          <div>
            <h2 className="mb-2 text-xl font-bold">About the instructor</h2>
            <p className="text-black/70 dark:text-white/70">{course.instructor.bio}</p>
          </div>
        )}
      </div>

      <aside className="flex h-fit flex-col gap-4 rounded-lg border border-black/10 p-5 dark:border-white/10">
        <p className="text-2xl font-bold">{formatPrice(course.price)}</p>

        {isOwner ? (
          <Link
            href={`/instructor/courses/${course.id}/edit`}
            className="w-full rounded-md border border-black/15 px-5 py-2.5 text-center text-sm font-medium hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
          >
            Manage course
          </Link>
        ) : enrollment ? (
          <Link
            href={`/learn/${course.slug}`}
            className="w-full rounded-md bg-black px-5 py-2.5 text-center text-sm font-medium text-white hover:bg-black/80 dark:bg-white dark:text-black dark:hover:bg-white/80"
          >
            Go to course
          </Link>
        ) : session?.user ? (
          <EnrollButton courseId={course.id} slug={course.slug} />
        ) : (
          <Link
            href={`/signin?callbackUrl=/courses/${course.slug}`}
            className="w-full rounded-md bg-black px-5 py-2.5 text-center text-sm font-medium text-white hover:bg-black/80 dark:bg-white dark:text-black dark:hover:bg-white/80"
          >
            Sign in to enroll
          </Link>
        )}
      </aside>
    </div>
  );
}
