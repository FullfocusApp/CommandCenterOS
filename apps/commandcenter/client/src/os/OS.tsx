import { WindowManagerProvider } from './WindowManager/WindowContext';
import { Desktop } from './Desktop/Desktop';
import { Taskbar } from './Taskbar/Taskbar';

export function OS() {
  return (
    <WindowManagerProvider>
      <div className="h-screen w-screen overflow-hidden bg-black">
        <Desktop />
        <Taskbar />
      </div>
    </WindowManagerProvider>
  );
}
