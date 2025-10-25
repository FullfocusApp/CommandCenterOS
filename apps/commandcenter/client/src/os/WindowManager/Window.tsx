import { Rnd } from 'react-rnd';
import { X, Minus, Square, Maximize2 } from 'lucide-react';
import { useWindowManager, type WindowState } from './WindowContext';
import { cn } from '@/shared/utils';

interface WindowProps {
  window: WindowState;
}

export function Window({ window }: WindowProps) {
  const {
    closeWindow,
    minimizeWindow,
    maximizeWindow,
    focusWindow,
    updateWindowPosition,
    updateWindowSize,
  } = useWindowManager();

  if (window.minimized) return null;

  const windowStyle = window.maximized
    ? {
        x: 0,
        y: 0,
        width: '100%',
        height: 'calc(100vh - 48px)', // Account for taskbar
      }
    : {
        x: window.x,
        y: window.y,
        width: window.width,
        height: window.height,
      };

  return (
    <Rnd
      default={windowStyle as any}
      position={window.maximized ? { x: 0, y: 0 } : { x: window.x, y: window.y }}
      size={
        window.maximized
          ? { width: '100%', height: 'calc(100vh - 48px)' }
          : { width: window.width, height: window.height }
      }
      minWidth={400}
      minHeight={300}
      bounds="window"
      dragHandleClassName="window-titlebar"
      disableDragging={window.maximized}
      enableResizing={!window.maximized}
      onDragStop={(e, d) => {
        if (!window.maximized) {
          updateWindowPosition(window.id, d.x, d.y);
        }
      }}
      onResizeStop={(e, direction, ref, delta, position) => {
        if (!window.maximized) {
          updateWindowSize(
            window.id,
            parseInt(ref.style.width),
            parseInt(ref.style.height)
          );
          updateWindowPosition(window.id, position.x, position.y);
        }
      }}
      style={{ zIndex: window.zIndex }}
      onMouseDown={() => focusWindow(window.id)}
      className={cn(
        "bg-background border border-border rounded-lg shadow-2xl overflow-hidden flex flex-col",
        "transition-all duration-200"
      )}
    >
      {/* Title Bar */}
      <div className="window-titlebar h-10 bg-muted/50 border-b border-border flex items-center justify-between px-3 cursor-move select-none">
        <div className="flex items-center space-x-2">
          {window.icon && <span className="text-sm">{window.icon}</span>}
          <span className="text-sm font-medium">{window.title}</span>
        </div>

        <div className="flex items-center space-x-1">
          <button
            onClick={() => minimizeWindow(window.id)}
            className="h-6 w-6 hover:bg-muted rounded flex items-center justify-center transition-colors"
          >
            <Minus className="h-3 w-3" />
          </button>
          <button
            onClick={() => maximizeWindow(window.id)}
            className="h-6 w-6 hover:bg-muted rounded flex items-center justify-center transition-colors"
          >
            {window.maximized ? (
              <Square className="h-3 w-3" />
            ) : (
              <Maximize2 className="h-3 w-3" />
            )}
          </button>
          <button
            onClick={() => closeWindow(window.id)}
            className="h-6 w-6 hover:bg-destructive hover:text-destructive-foreground rounded flex items-center justify-center transition-colors"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Window Content */}
      <div className="flex-1 overflow-auto bg-background">
        {window.component}
      </div>
    </Rnd>
  );
}
