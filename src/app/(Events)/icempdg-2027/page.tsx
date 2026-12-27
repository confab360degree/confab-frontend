import fs from 'node:fs/promises';
import path from 'node:path';

export const metadata = {
  title: 'ICEMPDG-AI 2027 | London, 20–21 March',
};

export default async function IcempdgPage() {
  const htmlPath = path.join(process.cwd(), 'public', 'icempdg-2027', 'index.html');
  let html = await fs.readFile(htmlPath, 'utf8');

  if (!/<base\s/i.test(html)) {
    html = html.replace('<head>', '<head>\n<base href="/icempdg-2027/">');
  }

  return (
    <main style={{ width: '100%', minHeight: '100vh' }}>
      <iframe
        srcDoc={html}
        title="ICEMPDG-AI 2027"
        style={{
          width: '100%',
          height: '100vh',
          border: 0,
          display: 'block',
        }}
      />
    </main>
  );
}