import Link from "next/link";

export type CourseCardData = {
  id: string;
  slug: string;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  price: number;
  level: string;
  instructor: { name: string };
  category: { name: string } | null;
};

function formatPrice(price: number) {
  if (price === 0) return "Free";
  return `$${(price / 100).toFixed(2)}`;
}

export function CourseCard({ course }: { course: CourseCardData }) {
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="flex flex-col overflow-hidden rounded-lg border border-black/10 transition hover:shadow-md dark:border-white/10"
    >
      <div className="flex aspect-video items-center justify-center bg-gradient-to-br from-slate-700 to-slate-900 text-white">
        {course.thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={course.thumbnailUrl}
            alt={course.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="px-4 text-center text-sm font-medium opacity-80">
            {course.title}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 font-semibold">{course.title}</h3>
        <p className="text-sm text-black/60 dark:text-white/60">
          {course.instructor.name}
        </p>
        <div className="mt-1 flex items-center gap-2 text-xs text-black/50 dark:text-white/50">
          {course.category && <span>{course.category.name}</span>}
          <span>&middot;</span>
          <span>{course.level.charAt(0) + course.level.slice(1).toLowerCase()}</span>
        </div>
        <p className="mt-1 font-bold">{formatPrice(course.price)}</p>
      </div>
    </Link>
  );
}
