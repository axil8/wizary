import { useLocation, match } from './lib/router';
import { Footer, TabBar } from './components/ui';
import { Bank } from './screens/Bank';
import { QuestionScreen } from './screens/Question';
import { Welcome } from './screens/Welcome';
import { Pin } from './screens/Pin';
import { Settings } from './screens/Settings';
import { MarkScreen } from './screens/Mark';
import { BacktestScreen, MapScreen } from './screens/Map';
import { Home } from './screens/Home';
import { Mistakes } from './screens/Mistakes';
import { MockExam } from './screens/Mock';
import { Landing } from './screens/Landing';
import { TeacherPack, Teachers } from './screens/Teachers';
import { Review } from './screens/Review';
import { PassPage, Passes } from './screens/Passes';
import { Switches } from './screens/Switches';
import { ModuleOff } from './screens/ModuleOff';
import { Companion } from './screens/Companion';
import { Goal } from './screens/Goal';
import { Qabool } from './screens/Qabool';
import { HistoryExam, HistoryIndex } from './screens/History';
import { screenOn, useModules } from './lib/modules';
import { useBand } from './lib/band';
import { WeeklyPaper } from './modules/paper';
import { FamilyScreen } from './modules/family';
import { InviteScreen, RedeemScreen, ShareScreen } from './modules/share';
import { LevelsScreen } from './modules/levels';
import { CardsScreen, LearnHome, LearnSubject, LessonScreen } from './modules/learn';
import { PhotoScreen } from './modules/photo';
import { SeasonHome, SeasonResults } from './modules/season';
import { Dates } from './screens/Dates';

export function App() {
  const { path, search } = useLocation();
  const modules = useModules();
  useBand(); // Z23: re-render every screen when the age band (type size, wording) changes
  // Z20: with the companion on, the home screen is the exam-year companion; off, the earlier home comes back.
  const companionOn = modules.modules.companion;
  let screen;
  let m: Record<string, string> | null;
  if (!screenOn(modules, path)) screen = <ModuleOff />;
  else if ((m = match('/q/:id/mark', path))) screen = <MarkScreen id={m.id!} />;
  else if ((m = match('/q/:id/photo', path))) screen = <PhotoScreen id={m.id!} />;
  else if ((m = match('/q/:id', path))) screen = <QuestionScreen id={m.id!} />;
  else if (path.startsWith('/bank')) screen = <Bank search={search} />;
  else if ((m = match('/teacher/:token', path))) screen = <TeacherPack token={m.token!} />;
  else if (path === '/teachers') screen = <Teachers />;
  else if (path === '/passes') screen = <Passes />;
  else if ((m = match('/pass/:token', path))) screen = <PassPage token={m.token!} />;
  else if ((m = match('/family/:token', path))) screen = <FamilyScreen token={m.token!} />;
  else if (path === '/share') screen = <ShareScreen />;
  else if (path === '/levels') screen = <LevelsScreen />;
  else if (path === '/learn') screen = <LearnHome />;
  else if ((m = match('/learn/s/:exam', path))) screen = <LearnSubject exam={m.exam!} />;
  else if ((m = match('/learn/t/:topic', path))) screen = <LessonScreen key={m.topic} topic={m.topic!} />;
  else if (path === '/cards') screen = <CardsScreen />;
  else if (path === '/invite') screen = <InviteScreen />;
  else if ((m = match('/r/:code', path))) screen = <RedeemScreen code={m.code!} />;
  else if (path === '/review') screen = <Review />;
  else if (path === '/switches') screen = <Switches />;
  else if (path === '/' || path === '/about') screen = <Landing />;
  else if (path === '/start') screen = <Welcome />;
  // Z27: with exam season on, /home is the quiet exam week, the results flow or the next round's track when the
  // calendar says so; the rest of the year it falls back to the usual home.
  else if (path === '/home') screen = modules.modules.exam_season ? <SeasonHome fallback={companionOn ? <Companion /> : <Home />} /> : companionOn ? <Companion /> : <Home />;
  else if (path === '/season/results') screen = <SeasonResults />;
  else if (path === '/dates') screen = <Dates />;
  else if (path === '/goal') screen = <Goal />;
  else if (path === '/qabool') screen = <Qabool />;
  else if (path === '/mistakes') screen = <Mistakes />;
  else if (path === '/mock') screen = <MockExam />;
  else if (path === '/paper') screen = <WeeklyPaper search={search} />;
  else if (path === '/map') screen = <MapScreen />;
  else if (path === '/map/backtest') screen = <BacktestScreen />;
  else if (path === '/history') screen = <HistoryIndex />;
  else if ((m = match('/history/:exam', path))) screen = <HistoryExam exam={m.exam!} />;
  else if (path === '/pin') screen = <Pin />;
  else if (path === '/settings') screen = <Settings />;
  else screen = <Welcome />;
  const showTabs = !['/', '/about', '/start', '/pin', '/teachers', '/review', '/switches', '/dates', '/passes'].includes(path) && !path.startsWith('/teacher/') && !path.startsWith('/pass/') && !path.startsWith('/family/') && !path.startsWith('/r/');
  return (
    <main className="screen">
      {screen}
      {/* AGENTS.md: the disclaimer shows on every screen, so it lives here once, not screen by screen. */}
      <div className="screen-inner" style={{ paddingBlock: 0 }}><Footer /></div>
      {showTabs && <TabBar path={path} />}
    </main>
  );
}
