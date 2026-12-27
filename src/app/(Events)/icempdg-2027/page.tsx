import fs from 'node:fs/promises';
import path from 'node:path';

export const metadata = {
  title: 'ICEMPDG-AI 2027 | London, 20–21 March',
};

export default function IcempdgPage() {
  return (
    <main style={{ width: '100%', minHeight: '100vh' }}>
      <iframe
        src="/icempdg-2027/index.html"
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