import { SafeAreaProvider } from 'react-native-safe-area-context';
import ErrorBoundary from 'react-native-error-boundary';
import MainScreen from './src/MainScreen';
import ErrorFallback from './src/ErrorFallback';

function App() {
  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <SafeAreaProvider>
        <MainScreen />
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

export default App;
