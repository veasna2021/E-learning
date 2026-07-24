import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function loadLectureWithCourse(id: string) {
  return prisma.lecture.findUnique({
    where: { id },
    include: {
      section: { include: { course: { select: { id: true, instructorId: true } } } },
    },
  });
}

const updateLectureSchema = z.object({
  title: z.string().min(1).max(150).optional(),
  order: z.number().int().min(0).optional(),
  isPreview: z.boolean().optional(),
  durationSeconds: z.number().int().min(0).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const lecture = await loadLectureWithCourse(id);
  if (!lecture) {
    return NextResponse.json({ error: "Lecture not found" }, { status: 404 });
  }
  if (lecture.section.course.instructorId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = updateLectureSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const updated = await prisma.lecture.update({
    where: { id },
    data: parsed.data,
  });

  return NextResponse.json({ lecture: updated });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const lecture = await loadLectureWithCourse(id);
  if (!lecture) {
    return NextResponse.json({ error: "Lecture not found" }, { status: 404 });
  }
  if (lecture.section.course.instructorId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.lecture.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
