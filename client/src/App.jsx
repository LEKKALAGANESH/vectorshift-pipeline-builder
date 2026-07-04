import { PipelinePage } from './features/pipeline/PipelinePage';

/**
 * Application shell. Kept intentionally thin — all pipeline concerns live inside
 * the `pipeline` feature so the app root stays a stable composition point.
 */
export default function App() {
  return <PipelinePage />;
}
