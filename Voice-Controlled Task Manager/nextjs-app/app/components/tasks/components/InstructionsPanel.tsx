import { FaMicrophone, FaBell, FaLightbulb, FaInfoCircle, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { InstructionsPanelProps } from '../types';

const InstructionsPanel: React.FC<InstructionsPanelProps> = ({ showInstructions, setShowInstructions }) => {
  if (!showInstructions) return null;

  return (
    <div className="mt-4 p-6 bg-gray-50 rounded-xl border border-gray-200">
      <h3 className="text-xl font-bold text-gray-900 mb-6 text-center">📋 Voice Task Manager Guide</h3>
      <div className="grid gap-6 md:grid-cols-2">
        {/* Voice Commands */}
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
            <h4 className="font-semibold text-blue-700 text-lg mb-3 flex items-center">
              <FaMicrophone className="mr-2 text-blue-600" />
              Voice Commands
            </h4>
            <ul className="space-y-2.5 text-gray-700">
              <li className="flex items-start">
                <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-0.5 rounded mr-2">Add</span>
                <span>"Add [task]" or just say your task</span>
              </li>
              <li className="flex items-start">
                <span className="bg-green-100 text-green-800 text-xs font-medium px-2 py-0.5 rounded mr-2">Complete</span>
                <span>"Complete [task name]", "Mark [task] as done", etc.</span>
              </li>
              <li className="flex items-start">
                <span className="bg-red-100 text-red-800 text-xs font-medium px-2 py-0.5 rounded mr-2">Delete</span>
                <span>"Delete [task name]", "Remove [task]", etc.</span>
              </li>
              <li className="pt-2 text-sm text-gray-500">
                Click the <FaMicrophone className="inline mx-1" /> button to toggle voice input
              </li>
            </ul>
          </div>

          {/* Alerts & Reminders */}
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
            <h4 className="font-semibold text-blue-700 text-lg mb-3 flex items-center">
              <FaBell className="mr-2 text-blue-600" />
              Alerts & Reminders
            </h4>
            <ul className="space-y-2.5 text-gray-700">
              <li className="flex items-start">
                <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2 py-0.5 rounded mr-2">Automatic Alerts</span>
                <span>You'll receive a browser notification when tasks are due</span>
              </li>
              <li className="space-y-2">
                <div className="flex items-start">
                  <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2 py-0.5 rounded mr-2">Time Formats</span>
                  <span className="text-sm font-medium text-gray-700">Supported Time Inputs:</span>
                </div>
                <div className="ml-16 space-y-1.5">
                  <div className="flex items-baseline">
                    <span className="inline-block w-36 font-mono text-sm bg-gray-50 px-2 py-0.5 rounded border border-gray-200">tomorrow at 5pm</span>
                    <span className="ml-2 text-xs text-gray-500">→ Sets 5:00 PM tomorrow</span>
                  </div>
                  <div className="flex items-baseline">
                    <span className="inline-block w-36 font-mono text-sm bg-gray-50 px-2 py-0.5 rounded border border-gray-200">at 15:30</span>
                    <span className="ml-2 text-xs text-gray-500">→ 24-hour format supported</span>
                  </div>
                  <div className="flex items-baseline">
                    <span className="inline-block w-36 font-mono text-sm bg-gray-50 px-2 py-0.5 rounded border border-gray-200">12 hours</span>
                    <span className="ml-2 text-xs text-gray-500">→ Converts to 12:00 PM</span>
                  </div>
                  <div className="flex items-baseline">
                    <span className="inline-block w-36 font-mono text-sm bg-gray-50 px-2 py-0.5 rounded border border-gray-200">at 9</span>
                    <span className="ml-2 text-xs text-gray-500">→ 9:00 AM (auto-detected)</span>
                  </div>
                  <div className="flex items-baseline">
                    <span className="inline-block w-36 font-mono text-sm bg-gray-50 px-2 py-0.5 rounded border border-gray-200">in 2 hours</span>
                    <span className="ml-2 text-xs text-gray-500">→ Relative time calculation</span>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Tips & Tricks */}
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
            <h4 className="font-semibold text-blue-700 text-lg mb-3 flex items-center">
              <FaLightbulb className="mr-2 text-yellow-500" />
              Tips & Tricks
            </h4>
            <ul className="space-y-3 text-gray-700">
              <li className="flex items-start">
                <span className="text-blue-500 mr-2">•</span>
                <div>
                  <span className="font-medium">Natural Language:</span>
                  <p className="text-sm text-gray-600">Use natural language like "Remind me to call John in 2 hours" or "Schedule meeting for next week"</p>
                </div>
              </li>
              <li className="flex items-start">
                <span className="text-blue-500 mr-2">•</span>
                <div>
                  <span className="font-medium">Editing Tasks:</span>
                  <p className="text-sm text-gray-600">Click on any task to edit its text, date, or time. Press Enter to save or Escape to cancel.</p>
                </div>
              </li>
              <li className="flex items-start">
                <span className="text-blue-500 mr-2">•</span>
                <div>
                  <span className="font-medium">Quick Actions:</span>
                  <p className="text-sm text-gray-600">Hover over tasks to reveal quick action buttons for editing and deleting.</p>
                </div>
              </li>
            </ul>
          </div>

          {/* Browser Support */}
          <div className="bg-blue-50 p-5 rounded-xl border border-blue-100">
            <h4 className="font-semibold text-blue-800 text-lg mb-2 flex items-center">
              <FaInfoCircle className="mr-2 text-blue-600" />
              Browser Support
            </h4>
            <p className="text-sm text-blue-700 mb-3">For the best experience, we recommend using the latest version of Chrome or Microsoft Edge with a working microphone.</p>
            <div className="text-xs text-blue-600 space-y-1">
              <p className="flex items-center"><FaCheckCircle className="mr-1.5 text-green-500" /> Chrome (recommended)</p>
              <p className="flex items-center"><FaCheckCircle className="mr-1.5 text-green-500" /> Microsoft Edge</p>
              <p className="flex items-center text-gray-500"><FaTimesCircle className="mr-1.5" /> Safari (limited support)</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstructionsPanel;
