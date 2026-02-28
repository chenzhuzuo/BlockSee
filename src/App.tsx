import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { ProgressProvider } from './context/ProgressContext';
import Layout from './components/Layout';
import { ErrorBoundary } from './components/ErrorBoundary';
import modulesConfig from './data/modules.json';

// Type assertion for modules config
const typedModulesConfig = modulesConfig as {
  modules: Array<{
    id: string;
    path: string;
    category: string;
    order: number;
    title: { zh: string; en: string };
    description: { zh: string; en: string };
    icon: string;
    color: string;
    difficulty: string;
    duration: string;
    prerequisites: string[];
    quiz?: string;
  }>;
  experiments?: Array<{
    id: string;
    path: string;
    category: string;
    order: number;
    title: { zh: string; en: string };
    description: { zh: string; en: string };
    icon: string;
    color: string;
    difficulty: string;
    duration: string;
    prerequisites: string[];
  }>;
};

// Lazy load pages for better performance
const Home = lazy(() => import('./pages/Home'));
const Hash01 = lazy(() => import('./pages/guides/Hash01'));
const Block02 = lazy(() => import('./pages/guides/Block02'));
const Blockchain03 = lazy(() => import('./pages/guides/Blockchain03'));
const Mining04 = lazy(() => import('./pages/guides/Mining04'));
const Halving05 = lazy(() => import('./pages/guides/Halving05'));
const Keys06 = lazy(() => import('./pages/guides/Keys06'));
const Bitcoin07 = lazy(() => import('./pages/guides/Bitcoin07'));
const Fork08 = lazy(() => import('./pages/guides/Fork08'));
const AMM09 = lazy(() => import('./pages/guides/AMM09'));
const HashBlockLab = lazy(() => import('./pages/experiments/HashBlockLab'));
const AMMLab = lazy(() => import('./pages/experiments/AMMLab'));
const LiquidationLab = lazy(() => import('./pages/experiments/LiquidationLab'));

// Map module IDs to components
const moduleComponents: Record<string, React.LazyExoticComponent<() => JSX.Element>> = {
  'hash-01': Hash01,
  'block-02': Block02,
  'blockchain-03': Blockchain03,
  'mining-04': Mining04,
  'halving-05': Halving05,
  'keys-06': Keys06,
  'bitcoin-07': Bitcoin07,
  'fork-08': Fork08,
  'amm-09': AMM09,
  'hash-block': HashBlockLab,
  'amm': AMMLab,
  'liquidation': LiquidationLab
};

// Loading component
function Loading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-cyan-900/20 to-black flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-400">Loading...</p>
      </div>
    </div>
  );
}

// Dynamic module loader component
function ModuleLoader({ moduleId }: { moduleId: string }) {
  const Component = moduleComponents[moduleId];

  if (!Component) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-cyan-900/20 to-black flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-2">Module Not Found</h1>
          <p className="text-gray-400">The requested module does not exist.</p>
        </div>
      </div>
    );
  }

  return (
    <Suspense fallback={<Loading />}>
      <Component />
    </Suspense>
  );
}

function App() {
  // Combine all modules and experiments
  const allModules = [...(typedModulesConfig.modules || []), ...(typedModulesConfig.experiments || [])];

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ProgressProvider>
          <Layout>
            <Suspense fallback={<Loading />}>
              <Routes>
                <Route path="/" element={<Home />} />

                {/* Dynamic routes from config */}
                {allModules.map((module) => (
                  <Route
                    key={module.id}
                    path={module.path}
                    element={<ModuleLoader moduleId={module.id} />}
                  />
                ))}

                {/* Fallback route */}
                <Route
                  path="*"
                  element={
                    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-cyan-900/20 to-black flex items-center justify-center">
                      <div className="text-center">
                        <h1 className="text-3xl font-bold text-white mb-4">404</h1>
                        <p className="text-gray-400 mb-6">Page not found</p>
                        <a
                          href="/"
                          className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg hover:opacity-90 transition-opacity"
                        >
                          Go Home
                        </a>
                      </div>
                    </div>
                  }
                />
              </Routes>
            </Suspense>
          </Layout>
        </ProgressProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
