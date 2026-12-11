import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const videoPath = path.join(process.cwd(), 'public', 'hero-video.mp4');
    const exists = fs.existsSync(videoPath);
    let size = 0;
    if (exists) {
      size = fs.statSync(videoPath).size;
    }
    return new Response(JSON.stringify({ exists, size }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message, stack: err.stack }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
