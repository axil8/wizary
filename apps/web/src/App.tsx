import { useLocation, match } from './lib/router';
import { TabBar } from './components/ui';
import { Bank } from './screens/Bank';
import { QuestionScreen } from './screens/Question';
import { Welcome } from './screens/Welcome';

export function App() {
  const { path, search } = useLocation();
  let screen;
  let m: Record<string, string> | null;
  if ((m = match('/q/:id', path))) screen = <QuestionScreen id={m.id!} />;
  else if (path.startsWith('/bank')) screen = <Bank search={search} />;
  else screen = <Welcome />;
  const showTabs = path !== '/' && path !== '/start';
  return (
    <main className="screen">
      {screen}
      {showTabs && <TabBar path={path} />}
    </main>
  );
}
