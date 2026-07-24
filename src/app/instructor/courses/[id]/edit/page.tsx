import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CourseSettingsForm } from "@/components/CourseSettingsForm";
import { CurriculumEditor } from "@/components/CurriculumEditor";

export default async function EditCoursePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();

  const [course, categories] = await Promise.all([
    prisma.course.findUnique({
      where: { id },
      include: {
        sections: {
          orderBy: { order: "asc" },
          include: { lectures: { orderBy: { order: "asc" } } },
        },
      },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!course) notFound();
  if (course.instructorId !== session?.user?.id) redirect("/instructor/dashboard");

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{course.title}</h1>
        <Link href={`/courses/${course.slug}`} className="text-sm underline">
          View course page
        </Link>
      </div>

      <CourseSettingsForm course={course} categories={categories} />
      <CurriculumEditor courseId={course.id} sections={course.sections} />
    </div>
  );
}
