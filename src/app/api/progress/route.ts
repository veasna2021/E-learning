import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const progressSchema = z.object({
  lectureId: z.string().min(1),
  completed: z.boolean().optional(),
  lastPositionSeconds: z.number().int().min(0).optional(),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = progressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const lecture = await prisma.lecture.findUnique({
    where: { id: parsed.data.lectureId },
    include: { section: { select: { courseId: true } } },
  });
  if (!lecture) {
    return NextResponse.json({ error: "Lecture not found" }, { status: 404 });
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId: session.user.id,
        courseId: lecture.section.courseId,
      },
    },
  });
  if (!enrollment) {
    return NextResponse.json({ error: "Not enrolled" }, { status: 403 });
  }

  const progress = await prisma.lectureProgress.upsert({
    where: {
      enrollmentId_lectureId: {
        enrollmentId: enrollment.id,
        lectureId: lecture.id,
      },
    },
    update: {
      ...(parsed.data.completed !== undefined && { completed: parsed.data.completed }),
      ...(parsed.data.lastPositionSeconds !== undefined && {
        lastPositionSeconds: parsed.data.lastPositionSeconds,
      }),
    },
    create: {
      enrollmentId: enrollment.id,
      lectureId: lecture.id,
      completed: parsed.data.completed ?? false,
      lastPositionSeconds: parsed.data.lastPositionSeconds ?? 0,
    },
  });

  return NextResponse.json({ progress });
}
