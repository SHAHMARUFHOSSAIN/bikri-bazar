import fs from 'fs';
import path from 'path';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const fileName = searchParams.get('file') || 'gemini_generated_video_d90b022b.mp4';
    const sourcePath = path.join('D:\\', fileName);
    const destPath = path.join(process.cwd(), 'public', 'my-farm-video.mp4');

    fs.copyFileSync(sourcePath, destPath);
    const stat = fs.statSync(destPath);

    return new Response(JSON.stringify({
      success: true,
      copiedFrom: fileName,
      destination: '/my-farm-video.mp4',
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
