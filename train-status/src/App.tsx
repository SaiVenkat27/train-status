import { CrossingProvider } from './hooks/useCrossingState';
import { StatusView } from './features/status/StatusView';
import { ScheduleView } from './features/schedule/ScheduleView';
import { MapPin, Train, Clock, Info } from 'lucide-react';

function App() {
  return (
    <CrossingProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
                  <Train className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900 dark:text-white">Train Status</h1>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Mahabubnagar Railway Crossing</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  16.74136°N, 77.98225°E
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-4xl mx-auto px-4 py-6">
          {/* Status Tab (Default View) */}
          <StatusView />

          {/* Schedule Section */}
          <section className="mt-10">
            <ScheduleView />
          </section>

          {/* Info Footer */}
          <footer className="mt-10 p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">How it works</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    This app predicts crossing closures using train timetables. It does not know about freight trains or live delays.
                    Real-time data from railway APIs will be added when available.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Data updates</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Status refreshes every few seconds. The timetable is updated by hand for now.
                    Its date is shown above.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Train className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Help improve accuracy</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Use the 👍/👎 buttons after a crossing to report if predictions were accurate.
                    Your feedback improves confidence scores for everyone.
                  </p>
                </div>
              </div>
            </div>
          </footer>
        </main>
      </div>
    </CrossingProvider>
  );
}

export default App;