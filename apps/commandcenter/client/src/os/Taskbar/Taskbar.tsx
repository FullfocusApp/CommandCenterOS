import { useWindowManager } from '../WindowManager/WindowContext';
import { Button } from '@/components/ui/button';
import { Sparkles, Menu, Wifi, Battery, Volume2 } from 'lucide-react';
import { cn } from '@/shared/utils';
import { useState } from 'react';

export function Taskbar() {
  const { windows, focusWindow, minimizeWindow } = useWindowManager();
  const [showStartMenu, setShowStartMenu] = useState(false);

  const now = new Date();
  const timeString = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });

  return (
    <>
      {/* Start Menu */}
      {showStartMenu && (
        <div className="absolute bottom-14 left-2 w-96 h-[500px] bg-background/95 backdrop-blur-xl border border-border rounded-lg shadow-2xl p-4">
          <div className="flex items-center space-x-3 mb-4 pb-4 border-b border-border">
            <div className="h-10 w-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="font-semibold">CommandCenterOS</div>
              <div className="text-xs text-muted-foreground">AI Operating System</div>
            </div>
          </div>

          <div className="text-sm text-muted-foreground mb-2">Pinned Apps</div>
          <div className="grid grid-cols-3 gap-2">
            {['AI Studio', 'Files', 'Terminal', 'Dashboard', 'Settings', 'App Store'].map(
              (app) => (
                <button
                  key={app}
                  className="flex flex-col items-center justify-center p-4 hover:bg-muted rounded-lg transition-colors"
                >
                  <div className="h-10 w-10 bg-primary/20 rounded-lg mb-2 flex items-center justify-center">
                    <Sparkles className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-xs text-center">{app}</span>
                </button>
              )
            )}
          </div>
        </div>
      )}

      {/* Taskbar */}
      <div className="absolute bottom-0 left-0 right-0 h-12 bg-background/80 backdrop-blur-xl border-t border-border flex items-center px-2 space-x-2">
        {/* Start Button */}
        <Button
          variant={showStartMenu ? "secondary" : "ghost"}
          size="sm"
          onClick={() => setShowStartMenu(!showStartMenu)}
          className="h-9 px-3"
        >
          <Menu className="h-4 w-4 mr-2" />
          <span className="font-semibold">Start</span>
        </Button>

        {/* AI Assistant Button */}
        <Button
          variant="ghost"
          size="sm"
          className="h-9 px-3 bg-gradient-to-r from-purple-500/20 to-pink-500/20 hover:from-purple-500/30 hover:to-pink-500/30"
        >
          <Sparkles className="h-4 w-4 mr-2" />
          <span className="font-semibold">Ask AI</span>
        </Button>

        {/* Window Buttons */}
        <div className="flex-1 flex items-center space-x-1 overflow-x-auto">
          {windows.filter(w => !w.minimized).map((window) => (
            <button
              key={window.id}
              onClick={() => focusWindow(window.id)}
              className={cn(
                "h-9 px-3 rounded flex items-center space-x-2 transition-colors",
                "hover:bg-muted/50",
                "max-w-[200px]"
              )}
            >
              {window.icon && <span>{window.icon}</span>}
              <span className="text-sm truncate">{window.title}</span>
            </button>
          ))}
        </div>

        {/* System Tray */}
        <div className="flex items-center space-x-2 text-sm">
          <button className="h-8 w-8 hover:bg-muted rounded flex items-center justify-center">
            <Wifi className="h-4 w-4" />
          </button>
          <button className="h-8 w-8 hover:bg-muted rounded flex items-center justify-center">
            <Volume2 className="h-4 w-4" />
          </button>
          <button className="h-8 w-8 hover:bg-muted rounded flex items-center justify-center">
            <Battery className="h-4 w-4" />
          </button>
          <div className="px-3 py-1 hover:bg-muted rounded cursor-pointer">
            <div className="text-xs font-medium">{timeString}</div>
            <div className="text-[10px] text-muted-foreground">
              {now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
