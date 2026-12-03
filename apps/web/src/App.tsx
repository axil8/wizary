import { S } from './lib/strings';

export function App() {
  return (
    <main className="screen">
      <div className="screen-inner">
        <h1 className="type-display">{S.appName}</h1>
        <p className="type-body">{S.tagline}</p>
        <p className="footer-note">{S.disclaimer}</p>
      </div>
    </main>
  );
}
