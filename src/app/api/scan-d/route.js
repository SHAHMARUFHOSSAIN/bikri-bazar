import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const dDrive = 'D:\\';
    const items = fs.readdirSync(dDrive);
    const videoFiles = [];

    for (const item of items) {
      try {
        const fullPath = path.join(dDrive, item);
        const stat = fs.statSync(fullPath);
        if (stat.isFile() && (item.endsWith('.mp4') || item.endsWith('.mov') || item.endsWith('.mkv') || item.endsWith('.avi') || item.endsWith('.webm') || stat.size > 1000000)) {
          videoFiles.push({
            name: item,
            sizeMB: (stat.size / (1024 * 1024)).toFixed(2)
          });
        }
      } catch (e) {}
    }

    return Response.json({ dDriveVideos: videoFiles, allItems: items.slice(0, 30) });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
