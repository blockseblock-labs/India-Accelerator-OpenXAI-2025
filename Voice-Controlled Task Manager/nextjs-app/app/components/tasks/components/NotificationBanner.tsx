import { FaBell, FaTimes } from 'react-icons/fa';
import { NotificationBannerProps } from '../types';

const NotificationBanner: React.FC<NotificationBannerProps> = ({
  notificationPermission,
  showPermissionRequest,
  requestNotificationPermission,
  setShowPermissionRequest
}) => {
  if (notificationPermission === 'granted' || !showPermissionRequest) {
    return null;
  }

  return (
    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 rounded">
      <div className="flex">
        <div className="flex-shrink-0">
          <FaBell className="h-5 w-5 text-yellow-400" aria-hidden="true" />
        </div>
        <div className="ml-3">
          <p className="text-sm text-yellow-700">
            Enable browser notifications to get reminders for your tasks.
          </p>
          <div className="mt-2">
            <div className="-mx-2 -my-1.5 flex">
              <button
                type="button"
                onClick={requestNotificationPermission}
                className="bg-yellow-50 px-2 py-1.5 rounded-md text-sm font-medium text-yellow-800 hover:bg-yellow-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-600"
              >
                Enable notifications
              </button>
              <button
                type="button"
                onClick={() => setShowPermissionRequest(false)}
                className="ml-3 bg-yellow-50 px-2 py-1.5 rounded-md text-sm font-medium text-yellow-800 hover:bg-yellow-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-600"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
        <div className="ml-auto pl-3">
          <div className="-mx-1.5 -my-1.5">
            <button
              type="button"
              onClick={() => setShowPermissionRequest(false)}
              className="inline-flex bg-yellow-50 rounded-md p-1.5 text-yellow-500 hover:bg-yellow-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-600"
              aria-label="Dismiss"
            >
              <span className="sr-only">Dismiss</span>
              <FaTimes className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationBanner;
