import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

export const runtime = 'nodejs'; // Required for file system access in Next.js app dir

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get('file');
  if (!file || typeof file === 'string') {
    return NextResponse.json({ success: false, error: 'No file uploaded' }, { status: 400 });
  }
  // @ts-ignore
  const buffer = Buffer.from(await file.arrayBuffer());
  // @ts-ignore
  const filename = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const savePath = path.join(process.cwd(), 'public', filename);
  await fs.writeFile(savePath, buffer);
  return NextResponse.json({ success: true, filename });
}
