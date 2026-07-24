import { NextResponse } from "next/server";
import { createReadStream } from "fs";
import { stat } from "fs/promises";
import { Readable } from "stream";
import path from "path";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { resolveVideoPath } from "@/lib/storage";

const CONTENT_TYPES: Record<string, string> = {
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".ogg": "video/ogg",
};

export async function GET(
  request: Request,
  { params }: { params: Promise<{ lectureId: string }> }
) {
  const { lectureId } = await params;

  const lecture = await prisma.lecture.findUnique({
    where: { id: lectureId },
    include: {
      section: { include: { course: { select: { id: true, instructorId: true } } } },
    },
  });

  if (!lecture || !lecture.videoPath) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 });
  }

  const session = await auth();
  const course = lecture.section.course;
  const isOwner = session?.user?.id === course.instructorId;

  if (!isOwner && !lecture.isPreview) {
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: session.user.id, courseId: course.id } },
    });
    if (!enrollment) {
      return NextResponse.json({ error: "Not enrolled" }, { status: 403 });
    }
  }

  const absolutePath = resolveVideoPath(lecture.videoPath);
  const stats = await stat(absolutePath);
  const fileSize = stats.size;
  const contentType = CONTENT_TYPES[path.extname(absolutePath)] ?? "application/octet-stream";

  const range = request.headers.get("range");

  if (!range) {
    const nodeStream = createReadStream(absolutePath);
    return new Response(Readable.toWeb(nodeStream) as ReadableStream, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(fileSize),
        "Accept-Ranges": "bytes",
      },
    });
  }

  const match = /bytes=(\d*)-(\d*)/.exec(range);
  const start = match?.[1] ? parseInt(match[1], 10) : 0;
  const end = match?.[2] ? parseInt(match[2], 10) : fileSize - 1;
  const safeEnd = Math.min(end, fileSize - 1);
  const chunkSize = safeEnd - start + 1;

  if (start >= fileSize || start > safeEnd) {
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": `bytes */${fileSize}` },
    });
  }

  const nodeStream = createReadStream(absolutePath, { start, end: safeEnd });

  return new Response(Readable.toWeb(nodeStream) as ReadableStream, {
    status: 206,
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(chunkSize),
      "Content-Range": `bytes ${start}-${safeEnd}/${fileSize}`,
      "Accept-Ranges": "bytes",
    },
  });
}
