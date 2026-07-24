import { prisma } from "@/lib/prisma";
import { NewCourseForm } from "./NewCourseForm";

export default async function NewCoursePage() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold">Create a new course</h1>
      <NewCourseForm categories={categories} />
    </div>
  );
}
