import { useWindowManager } from '../WindowManager/WindowContext';
import { Window } from '../WindowManager/Window';
import { Bot, FolderOpen, Terminal, Sparkles } from 'lucide-react';
import { cn } from '@/shared/utils';

interface DesktopIconProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}

function DesktopIcon({ icon, label, onClick }: DesktopIconProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center space-y-2 p-4",
        "hover:bg-white/10 rounded-lg transition-colors w-24 h-24",
        "text-white group cursor-pointer"
      )}
    >
      <div className="text-white group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <span className="text-xs font-medium text-center break-words">{label}</span>
    </button>
  );
}

export function Desktop() {
  const { windows, openWindow } = useWindowManager();

  const handleOpenAIStudio = () => {
    openWindow(
      'AI Studio',
      <div className="p-6">
        <h2 className="text-2xl font-bold mb-4">AI Studio</h2>
        <p className="text-muted-foreground mb-4">
          Create any application by talking to AI...
        </p>
        <div className="bg-muted/30 rounded-lg p-4">
          <p className="text-sm text-muted-foreground">
            Coming soon: Voice-activated app generation!
          </p>
        </div>
      </div>,
      <Sparkles className="h-4 w-4" />
    );
  };

  const handleOpenFileExplorer = () => {
    openWindow(
      'File Explorer',
      <div className="p-6">
        <h2 className="text-2xl font-bold mb-4">File Explorer</h2>
        <p className="text-muted-foreground">Browse your files and projects...</p>
      </div>,
      <FolderOpen className="h-4 w-4" />
    );
  };

  const handleOpenTerminal = () => {
    openWindow(
      'Terminal',
      <div className="bg-black p-4 h-full font-mono text-green-400">
        <div>CommandCenterOS Terminal v1.0.0</div>
        <div className="mt-2">Type 'help' for available commands</div>
        <div className="mt-4 flex items-center">
          <span className="text-blue-400">user@commandcenter:~$</span>
          <span className="ml-2 animate-pulse">_</span>
        </div>
      </div>,
      <Terminal className="h-4 w-4" />
    );
  };

  const handleOpenDashboard = () => {
    openWindow(
      'Dashboard',
      <div className="p-6">
        <h2 className="text-2xl font-bold mb-4">Project Dashboard</h2>
        <p className="text-muted-foreground">
          View your projects and AI agent activity...
        </p>
      </div>,
      <Bot className="h-4 w-4" />
    );
  };

  return (
    <div
      className="relative h-full w-full bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
      }}
    >
      {/* Desktop Icons */}
      <div className="absolute top-4 left-4 flex flex-col space-y-2">
        <DesktopIcon
          icon={<Sparkles className="h-10 w-10" />}
          label="AI Studio"
          onClick={handleOpenAIStudio}
        />
        <DesktopIcon
          icon={<FolderOpen className="h-10 w-10" />}
          label="Files"
          onClick={handleOpenFileExplorer}
        />
        <DesktopIcon
          icon={<Terminal className="h-10 w-10" />}
          label="Terminal"
          onClick={handleOpenTerminal}
        />
        <DesktopIcon
          icon={<Bot className="h-10 w-10" />}
          label="Dashboard"
          onClick={handleOpenDashboard}
        />
      </div>

      {/* Render Windows */}
      {windows.map(window => (
        <Window key={window.id} window={window} />
      ))}
    </div>
  );
}
