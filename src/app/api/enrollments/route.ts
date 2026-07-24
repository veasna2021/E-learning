import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const enrollments = await prisma.enrollment.findMany({
    where: { userId: session.user.id },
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

  const withProgress = enrollments.map((enrollment) => {
    const totalLectures = enrollment.course.sections.reduce(
      (sum, section) => sum + section.lectures.length,
      0
    );
    const completedLectures = enrollment.progress.filter((p) => p.completed).length;
    return {
      id: enrollment.id,
      enrolledAt: enrollment.enrolledAt,
      course: {
        id: enrollment.course.id,
        title: enrollment.course.title,
        slug: enrollment.course.slug,
        thumbnailUrl: enrollment.course.thumbnailUrl,
        instructorName: enrollment.course.instructor.name,
      },
      totalLectures,
      completedLectures,
      percentComplete:
        totalLectures === 0 ? 0 : Math.round((completedLectures / totalLectures) * 100),
    };
  });

  return NextResponse.json({ enrollments: withProgress });
}

const enrollSchema = z.object({
  courseId: z.string().min(1),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = enrollSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const course = await prisma.course.findUnique({
    where: { id: parsed.data.courseId },
  });
  if (!course || !course.published) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  const enrollment = await prisma.enrollment.upsert({
    where: {
      userId_courseId: { userId: session.user.id, courseId: course.id },
    },
    update: {},
    create: { userId: session.user.id, courseId: course.id },
  });

  return NextResponse.json({ enrollment }, { status: 201 });
}
