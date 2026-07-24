import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { slugify } from "../src/lib/slug";

const prisma = new PrismaClient();

async function main() {
  const categories = await Promise.all(
    ["Web Development", "Design", "Business"].map((name) =>
      prisma.category.upsert({
        where: { slug: slugify(name) },
        update: {},
        create: { name, slug: slugify(name) },
      })
    )
  );

  const instructorPasswordHash = await bcrypt.hash("password123", 10);
  const instructor = await prisma.user.upsert({
    where: { email: "instructor@example.com" },
    update: {},
    create: {
      name: "Jamie Rivera",
      email: "instructor@example.com",
      passwordHash: instructorPasswordHash,
      role: "INSTRUCTOR",
      bio: "Full-stack developer and educator with 10 years of industry experience.",
    },
  });

  const studentPasswordHash = await bcrypt.hash("password123", 10);
  await prisma.user.upsert({
    where: { email: "student@example.com" },
    update: {},
    create: {
      name: "Alex Chen",
      email: "student@example.com",
      passwordHash: studentPasswordHash,
      role: "STUDENT",
    },
  });

  const courseDefs = [
    {
      title: "Complete Web Development Bootcamp",
      description:
        "Learn HTML, CSS, JavaScript, and modern frameworks from scratch and build real projects.",
      level: "BEGINNER" as const,
      price: 4999,
      category: categories[0],
      sections: [
        { title: "Getting Started", lectures: ["Welcome to the course", "Setting up your environment"] },
        { title: "HTML & CSS Fundamentals", lectures: ["Writing your first HTML page", "Styling with CSS"] },
      ],
    },
    {
      title: "UI/UX Design Principles",
      description:
        "Master the fundamentals of user interface and user experience design with hands-on projects.",
      level: "BEGINNER" as const,
      price: 0,
      category: categories[1],
      sections: [
        { title: "Design Foundations", lectures: ["What is UX?", "Color theory basics"] },
        { title: "Prototyping", lectures: ["Wireframing your first app"] },
      ],
    },
    {
      title: "Startup Fundamentals for Founders",
      description:
        "A practical guide to validating ideas, building a business model, and raising your first round.",
      level: "INTERMEDIATE" as const,
      price: 2999,
      category: categories[2],
      sections: [
        { title: "Validating Your Idea", lectures: ["Talking to customers", "Building an MVP"] },
      ],
    },
  ];

  for (const def of courseDefs) {
    const slug = slugify(def.title);
    const course = await prisma.course.upsert({
      where: { slug },
      update: {},
      create: {
        title: def.title,
        slug,
        description: def.description,
        level: def.level,
        price: def.price,
        published: true,
        instructorId: instructor.id,
        categoryId: def.category.id,
      },
    });

    const existingSections = await prisma.section.count({ where: { courseId: course.id } });
    if (existingSections === 0) {
      for (const [sectionOrder, sectionDef] of def.sections.entries()) {
        const section = await prisma.section.create({
          data: { title: sectionDef.title, order: sectionOrder, courseId: course.id },
        });
        for (const [lectureOrder, lectureTitle] of sectionDef.lectures.entries()) {
          await prisma.lecture.create({
            data: {
              title: lectureTitle,
              order: lectureOrder,
              isPreview: sectionOrder === 0 && lectureOrder === 0,
              sectionId: section.id,
            },
          });
        }
      }
    }
  }

  console.log("Seed complete.");
  console.log("Instructor login: instructor@example.com / password123");
  console.log("Student login:    student@example.com / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
