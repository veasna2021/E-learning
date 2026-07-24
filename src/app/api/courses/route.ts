import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { uniqueSlug } from "@/lib/slug";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();
  const category = searchParams.get("category")?.trim();
  const level = searchParams.get("level")?.trim();
  const mine = searchParams.get("mine") === "1";

  const session = await auth();

  const where: Record<string, unknown> = mine
    ? { instructorId: session?.user?.id }
    : { published: true };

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

  if (mine && !session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const courses = await prisma.course.findMany({
    where,
    include: {
      instructor: { select: { id: true, name: true } },
      category: { select: { name: true, slug: true } },
      _count: { select: { enrollments: true, sections: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ courses });
}

const createCourseSchema = z.object({
  title: z.string().min(3).max(150),
  description: z.string().min(10).max(5000),
  price: z.number().int().min(0).max(1_000_000).default(0),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).default("BEGINNER"),
  categoryId: z.string().optional().nullable(),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "INSTRUCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = createCourseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const slug = await uniqueSlug(
    parsed.data.title,
    async (candidate) =>
      (await prisma.course.count({ where: { slug: candidate } })) > 0
  );

  const course = await prisma.course.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      price: parsed.data.price,
      level: parsed.data.level,
      categoryId: parsed.data.categoryId || null,
      slug,
      instructorId: session.user.id,
    },
  });

  return NextResponse.json({ course }, { status: 201 });
}
