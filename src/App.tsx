import { ErrorBoundary } from './components/ErrorBoundary';
import { AlphaHormonePortal } from './features/hormones/AlphaHormonePortal';

export default function App() {
  return (
    <ErrorBoundary>
      <AlphaHormonePortal />
    </ErrorBoundary>
  );
}
