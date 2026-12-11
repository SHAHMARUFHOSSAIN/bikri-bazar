import fs from 'fs';
import path from 'path';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const fileName = searchParams.get('file') || 'gemini_generated_video_d90b022b.mp4';
    const sourcePath = path.join('D:\\', fileName);
    const publicDir = path.join(process.cwd(), 'public');
    const realVideoDest = path.join(publicDir, 'agro-hero.mp4');

    // Copy to agro-hero.mp4 directly
    fs.copyFileSync(sourcePath, realVideoDest);

    const stat = fs.statSync(realVideoDest);

    return new Response(JSON.stringify({
      success: true,
      copiedFrom: fileName,
      destination: '/agro-hero.mp4',
      sizeMB: (stat.size / (1024 * 1024)).toFixed(2)
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
