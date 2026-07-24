import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function loadSectionWithCourse(id: string) {
  return prisma.section.findUnique({
    where: { id },
    include: { course: { select: { instructorId: true } } },
  });
}

const updateSectionSchema = z.object({
  title: z.string().min(1).max(150).optional(),
  order: z.number().int().min(0).optional(),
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

  const section = await loadSectionWithCourse(id);
  if (!section) {
    return NextResponse.json({ error: "Section not found" }, { status: 404 });
  }
  if (section.course.instructorId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = updateSectionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const updated = await prisma.section.update({
    where: { id },
    data: parsed.data,
  });

  return NextResponse.json({ section: updated });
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

  const section = await loadSectionWithCourse(id);
  if (!section) {
    return NextResponse.json({ error: "Section not found" }, { status: 404 });
  }
  if (section.course.instructorId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.section.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
