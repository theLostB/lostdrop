import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const DATA_PATH = path.join(process.cwd(), 'public', 'data.json');

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { code, fields, desc, imageFiles, dataFiles } = body;
    if (!code) return NextResponse.json({ success: false, error: 'No code provided' });
    let data: any[] = [];
    try {
      const file = await fs.readFile(DATA_PATH, 'utf-8');
      data = file.trim() ? JSON.parse(file) : [];
      if (!Array.isArray(data)) data = [];
    } catch {
      data = [];
    }
    const codeStr = String(code).trim();
    console.log('PATCH received code:', codeStr);
    console.log('All codes in data:', data.map((item: any) => String(item.code).trim()));
    const idx = data.findIndex((item: any) => String(item.code).trim() === codeStr);
    if (idx === -1) return NextResponse.json({ success: false, error: 'Vault not found' });
    data[idx] = {
      ...data[idx],
      fields,
      desc,
      imageFiles,
      dataFiles
    };
    await fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2), 'utf-8');
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: error?.toString?.() });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    let data: any[] = [];
    try {
      const file = await fs.readFile(DATA_PATH, 'utf-8');
      data = file.trim() ? JSON.parse(file) : [];
      if (!Array.isArray(data)) data = [];
    } catch {
      data = [];
    }

    // Generate unique 6-digit code
    let code;
    do {
      code = Math.floor(100000 + Math.random() * 900000).toString();
    } while (data.some((item: any) => item.code === code));

    const vault = { ...body, code };
    data.push(vault);
    await fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2), 'utf-8');
    return NextResponse.json({ success: true, code });
  } catch (error) {
    return NextResponse.json({ success: false, error: error?.toString?.() });
  }
}

