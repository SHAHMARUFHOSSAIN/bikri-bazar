import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const publicDir = path.join(process.cwd(), 'public');
    const items = fs.readdirSync(publicDir);
    const details = items.map(name => {
      const p = path.join(publicDir, name);
      const stat = fs.statSync(p);
      return {
        name,
        size: stat.size,
        sizeMB: (stat.size / (1024 * 1024)).toFixed(2)
      };
    });
    return Response.json({ publicPath: publicDir, details });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
