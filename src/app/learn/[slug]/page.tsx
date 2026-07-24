import { redirect, notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LearnPlayer } from "@/components/LearnPlayer";

export default async function LearnPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();
  if (!session?.user) redirect("/signin");

  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      sections: {
        orderBy: { order: "asc" },
        include: { lectures: { orderBy: { order: "asc" } } },
      },
    },
  });
  if (!course) notFound();

  const isOwner = course.instructorId === session.user.id;

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: session.user.id, courseId: course.id } },
    include: { progress: true },
  });

  if (!enrollment && !isOwner) {
    redirect(`/courses/${course.slug}`);
  }

  const progressMap: Record<string, boolean> = {};
  for (const p of enrollment?.progress ?? []) {
    progressMap[p.lectureId] = p.completed;
  }

  const firstLecture = course.sections.flatMap((s) => s.lectures)[0] ?? null;

  return (
    <LearnPlayer
      courseTitle={course.title}
      sections={course.sections}
      initialProgress={progressMap}
      initialLectureId={firstLecture?.id ?? null}
    />
  );
}
