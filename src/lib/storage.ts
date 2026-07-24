import { mkdir, writeFile } from "fs/promises";
import path from "path";

export const UPLOADS_ROOT = path.join(
  /* turbopackIgnore: true */ process.cwd(),
  "uploads"
);

export async function saveVideoFile(
  courseId: string,
  lectureId: string,
  file: File
): Promise<string> {
  const dir = path.join(UPLOADS_ROOT, courseId);
  await mkdir(dir, { recursive: true });

  const ext = path.extname(file.name) || ".mp4";
  const relativePath = path.join(courseId, `${lectureId}${ext}`);
  const absolutePath = path.join(UPLOADS_ROOT, relativePath);

  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(absolutePath, buffer);

  return relativePath.split(path.sep).join("/");
}

export function resolveVideoPath(relativePath: string): string {
  return path.join(UPLOADS_ROOT, relativePath);
}
