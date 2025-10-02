import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code');
  if (!code) return NextResponse.json({ error: 'No code provided' }, { status: 400 });

  const filePath = path.join(process.cwd(), 'public', 'data.json');
  try {
    const data = JSON.parse(await fs.readFile(filePath, 'utf-8'));
    const found = data.find((item: any) => item.code === code || item.code === Number(code));
    if (found) return NextResponse.json(found);
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  } catch {
    return NextResponse.json({ error: 'Read error' }, { status: 500 });
  }
}