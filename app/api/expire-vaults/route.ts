import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

export const runtime = 'nodejs';

// This API route will check for expired vaults and delete them and their files
export async function GET() {
  const dataPath = path.join(process.cwd(), 'public', 'data.json');
  let data: any[] = [];
  try {
    const file = await fs.readFile(dataPath, 'utf-8');
    data = JSON.parse(file);
  } catch {
    // If file not found or invalid, nothing to expire
    return NextResponse.json({ expired: 0 });
  }
  const now = Date.now();
  let expiredCount = 0;
  const filtered = [];
  for (const vault of data) {
    if (vault.createdAt && now - vault.createdAt > 1 * 60 * 1000) {
      // Delete files/images
      for (const f of [...(vault.imageFiles||[]), ...(vault.dataFiles||[])]) {
        if (typeof f === 'string' && f) {
          const filePath = path.join(process.cwd(), 'public', f);
          try { await fs.unlink(filePath); } catch {}
        }
      }
      expiredCount++;
    } else {
      filtered.push(vault);
    }
  }
  await fs.writeFile(dataPath, JSON.stringify(filtered, null, 2), 'utf-8');
  return NextResponse.json({ expired: expiredCount });
}
