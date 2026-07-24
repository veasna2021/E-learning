"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { uniqueSlug } from "@/lib/slug";

const schema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(150),
  description: z.string().min(10, "Description must be at least 10 characters").max(5000),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  priceDollars: z.coerce.number().min(0).max(10_000),
  categoryId: z.string().optional(),
});

export async function createCourseAction(
  _prevState: string | undefined,
  formData: FormData
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "INSTRUCTOR") {
    return "Unauthorized";
  }

  const parsed = schema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    level: formData.get("level"),
    priceDollars: formData.get("price"),
    categoryId: formData.get("categoryId") || undefined,
  });

  if (!parsed.success) {
    return parsed.error.issues[0]?.message ?? "Invalid input";
  }

  const slug = await uniqueSlug(
    parsed.data.title,
    async (candidate) => (await prisma.course.count({ where: { slug: candidate } })) > 0
  );

  const course = await prisma.course.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      level: parsed.data.level,
      price: Math.round(parsed.data.priceDollars * 100),
      categoryId: parsed.data.categoryId || null,
      slug,
      instructorId: session.user.id,
    },
  });

  redirect(`/instructor/courses/${course.id}/edit`);
}
