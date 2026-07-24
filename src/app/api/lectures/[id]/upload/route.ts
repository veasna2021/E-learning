import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveVideoFile } from "@/lib/storage";

const ALLOWED_TYPES = ["video/mp4", "video/webm", "video/ogg"];
const MAX_SIZE_BYTES = 500 * 1024 * 1024; // 500MB

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: lectureId } = await params;
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const lecture = await prisma.lecture.findUnique({
    where: { id: lectureId },
    include: {
      section: { include: { course: { select: { id: true, instructorId: true } } } },
    },
  });
  if (!lecture) {
    return NextResponse.json({ error: "Lecture not found" }, { status: 404 });
  }
  if (lecture.section.course.instructorId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const formData = await request.formData();
  const file = formData.get("video");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No video file provided" }, { status: 400 });
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: "Unsupported video format. Use MP4, WebM, or OGG." },
      { status: 400 }
    );
  }
  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: "Video is too large (max 500MB)" }, { status: 400 });
  }

  const relativePath = await saveVideoFile(
    lecture.section.course.id,
    lecture.id,
    file
  );

  const updated = await prisma.lecture.update({
    where: { id: lectureId },
    data: { videoPath: relativePath },
  });

  return NextResponse.json({ lecture: updated });
}
