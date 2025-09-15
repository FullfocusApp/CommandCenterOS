import { useState, useRef, useEffect, KeyboardEvent } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Send, MoreVertical, Bot, User, ChevronUp, ChevronDown, Maximize2, Minimize2, Hash, Globe, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import type { ChatMessage, Task } from "@shared/schema";

interface PMChatInterfaceProps {
  expanded?: boolean;
  onToggleExpanded?: (expanded: boolean) => void;
  selectedTask?: Task | null;
  onTaskSelect?: (task: Task) => void;
  isMobile?: boolean;
}

export function PMChatInterface({ expanded = false, onToggleExpanded, selectedTask, onTaskSelect, isMobile = false }: PMChatInterfaceProps) {
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showSlashCommands, setShowSlashCommands] = useState(false);
  const [chatMode, setChatMode] = useState<'global' | 'task'>('global');
  const chatEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  // Determine current context and query key
  const isTaskContext = chatMode === 'task' && selectedTask;
  const queryKey = isTaskContext 
    ? ["/api/chat/messages", { taskId: selectedTask?.id }]
    : ["/api/chat/messages", { global: true }];
    
  const { data: allMessages = [] } = useQuery<ChatMessage[]>({
    queryKey: ["/api/chat/messages"],
    refetchInterval: 2000, // Poll for new messages
  });
  
  // Filter messages based on context
  const messages = isTaskContext 
    ? allMessages.filter(msg => msg.taskId === selectedTask?.id)
    : allMessages.filter(msg => !msg.taskId); // Global messages only

  const sendMessageMutation = useMutation({
    mutationFn: async (message: { from: "user" | "pm"; text: string; taskId?: string }) => {
      const response = await apiRequest("POST", "/api/chat/messages", {
        from: message.from,
        text: message.text,
        taskId: message.taskId,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat/messages"] });
      if (input.trim()) {
        setIsTyping(true);
        setTimeout(() => setIsTyping(false), 2000);
      }
    },
  });

  const handleSendMessage = () => {
    const message = input.trim();
    if (message && !sendMessageMutation.isPending) {
      // Check if it's a slash command
      if (message.startsWith('/')) {
        handleSlashCommand(message);
      } else {
        sendMessageMutation.mutate({
          from: "user",
          text: message,
          taskId: isTaskContext ? selectedTask?.id : undefined,
        });
      }
      setInput("");
    }
  };

  const handleKeyPress = (e: KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const messageDate = new Date(date);
    const diffInMinutes = Math.floor((now.getTime() - messageDate.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
    const hours = Math.floor(diffInMinutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  };

  const handleSlashCommand = async (command: string) => {
    const parts = command.trim().split(' ');
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);

    try {
      switch (cmd) {
        case '/new':
          if (args.length === 0) {
            throw new Error('Usage: /new [task description]');
          }
          const taskTitle = args.join(' ');
          const newTaskResponse = await apiRequest('POST', '/api/tasks', {
            id: `DD-${Date.now().toString().slice(-3)}`,
            title: taskTitle,
            description: `Task created via chat: ${taskTitle}`,
            agents: ['Gemini', 'Codex', 'Claude'],
            branch: `feature/${taskTitle.toLowerCase().replace(/\s+/g, '-')}`,
            execQuality: 0,
            status: 'in_progress',
            priority: 'medium',
            watchers: ['user@dockdirect.com'],
            visuals: {},
            notes: 'Created via PM agent chat interface',
          });
          queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
          break;
          
        case '/priority':
          if (args.length < 2) {
            throw new Error('Usage: /priority [task-id] [urgent|high|medium|low]');
          }
          const [taskId, priority] = args;
          await apiRequest('PATCH', `/api/tasks/${taskId}/priority`, { priority });
          queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
          break;
          
        case '/assign':
          if (args.length < 2) {
            throw new Error('Usage: /assign [task-id] [agent]');
          }
          // This would require a new API endpoint, for now just show confirmation
          break;
          
        case '/review':
          if (args.length < 1) {
            throw new Error('Usage: /review [task-id]');
          }
          const reviewTaskId = args[0];
          await apiRequest('PATCH', `/api/tasks/${reviewTaskId}/status`, { status: 'pending_review' });
          queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
          break;
          
        default:
          throw new Error(`Unknown command: ${cmd}. Available commands: /new, /priority, /assign, /review`);
      }
      
      // Send success message from PM agent
      setTimeout(async () => {
        await sendMessageMutation.mutateAsync({
          from: "pm",
          text: generateCommandResponse(command, args),
          taskId: isTaskContext ? selectedTask?.id : undefined,
        });
      }, 500);
      
    } catch (error) {
      // Send error message from PM agent
      setTimeout(async () => {
        await sendMessageMutation.mutateAsync({
          from: "pm", 
          text: `Error: ${error instanceof Error ? error.message : 'Command failed'}`,
          taskId: isTaskContext ? selectedTask?.id : undefined,
        });
      }, 500);
    }
  };

  const generateCommandResponse = (command: string, args: string[]) => {
    const cmd = command.split(' ')[0].toLowerCase();
    switch (cmd) {
      case '/new':
        return `✅ Created new task: "${args.join(' ')}". I've assigned Gemini, Codex, and Claude to work on it. You'll see it appear in the task sidebar shortly.`;
      case '/priority':
        return `✅ Updated task ${args[0]} priority to ${args[1]}. The team has been notified of the priority change.`;
      case '/assign':
        return `✅ Would assign task ${args[0]} to ${args[1]}. (Assignment API coming soon)`;
      case '/review':
        return `✅ Marked task ${args[0]} as ready for review. It's now in your pending review queue.`;
      default:
        return `✅ Command executed successfully.`;
    }
  };

  const getSlashCommandSuggestions = () => {
    if (!input.startsWith('/')) return [];
    const commands = [
      { cmd: '/new', desc: 'Create a new task', usage: '/new [task description]' },
      { cmd: '/priority', desc: 'Change task priority', usage: '/priority [task-id] [urgent|high|medium|low]' },
      { cmd: '/assign', desc: 'Assign task to agent', usage: '/assign [task-id] [agent]' },
      { cmd: '/review', desc: 'Mark task ready for review', usage: '/review [task-id]' },
    ];
    const currentInput = input.toLowerCase();
    return commands.filter(c => c.cmd.startsWith(currentInput) || currentInput === '/');
  };

  const handleInputChange = (value: string) => {
    setInput(value);
    setShowSlashCommands(value.startsWith('/') && value.length > 0);
  };

  // Auto-switch to task context when task is selected
  useEffect(() => {
    if (selectedTask && chatMode === 'global') {
      setChatMode('task');
    }
  }, [selectedTask, chatMode]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  return (
    <div className="h-full glass-effect border-t border-border/50 flex flex-col backdrop-blur-xl">
      {/* Header - Only show when expanded */}
      {expanded && (
        <div className="p-4 border-b border-border/50 bg-premium-gradient-subtle">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 bg-gradient-to-br from-primary to-primary/80 rounded-lg flex items-center justify-center">
                <Bot className="h-3 w-3 text-primary-foreground" />
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <h3 className="text-sm font-semibold">PM Agent</h3>
                  <Badge 
                    variant="outline" 
                    className={`text-xs h-5 ${
                      isTaskContext 
                        ? 'bg-blue-500/10 text-blue-600 border-blue-200 dark:border-blue-800 dark:text-blue-400'
                        : 'bg-green-500/10 text-green-600 border-green-200 dark:border-green-800 dark:text-green-400'
                    }`}
                  >
                    {isTaskContext ? (
                      <><Hash className="h-3 w-3 mr-1" />{selectedTask?.id}</>
                    ) : (
                      <><Globe className="h-3 w-3 mr-1" />Global</>
                    )}
                  </Badge>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-xs text-muted-foreground">
                    {isTaskContext ? `Context: ${selectedTask?.title}` : 'Online - Global chat'}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="flex items-center bg-muted rounded-md p-1">
                <Button 
                  variant={chatMode === 'global' ? 'default' : 'ghost'}
                  size="sm"
                  className="h-6 px-2 text-xs"
                  onClick={() => setChatMode('global')}
                  data-testid="global-chat-mode"
                >
                  <Globe className="h-3 w-3 mr-1" />
                  Global
                </Button>
                <Button 
                  variant={chatMode === 'task' ? 'default' : 'ghost'}
                  size="sm"
                  className="h-6 px-2 text-xs"
                  onClick={() => setChatMode('task')}
                  disabled={!selectedTask}
                  data-testid="task-chat-mode"
                >
                  <Hash className="h-3 w-3 mr-1" />
                  Task
                </Button>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => onToggleExpanded?.(false)}
                className="text-muted-foreground hover:text-foreground"
                data-testid="minimize-chat"
              >
                <Minimize2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Chat Messages - Only show when expanded */}
      {expanded && (
        <div className="flex-1 p-4 space-y-4 overflow-y-auto" data-testid="chat-messages">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex items-start space-x-3 ${
              message.from === "user" ? "justify-end" : ""
            }`}
          >
            {message.from === "pm" && (
              <div className="w-6 h-6 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center flex-shrink-0">
                <Bot className="h-3 w-3 text-primary-foreground" />
              </div>
            )}
            
            <div className={`flex-1 space-y-1 ${message.from === "user" ? "text-right" : ""}`}>
              <div
                className={`rounded-2xl px-4 py-3 max-w-sm ${
                  message.from === "user"
                    ? "bg-primary text-primary-foreground rounded-tr-sm ml-auto"
                    : "bg-muted text-foreground rounded-tl-sm"
                }`}
              >
                <p className="text-sm whitespace-pre-wrap" data-testid={`message-${message.id}`}>
                  {message.text}
                </p>
              </div>
              <p className={`text-xs text-muted-foreground ${message.from === "user" ? "pr-1" : "pl-1"}`}>
                {formatTime(message.timestamp)}
              </p>
            </div>

            {message.from === "user" && (
              <div className="w-6 h-6 bg-muted rounded-full flex items-center justify-center flex-shrink-0">
                <User className="h-3 w-3 text-muted-foreground" />
              </div>
            )}
          </div>
        ))}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center flex-shrink-0">
              <Bot className="h-3 w-3 text-primary-foreground" />
            </div>
            <div className="flex-1">
              <div className="bg-muted rounded-2xl rounded-tl-sm px-4 py-3 max-w-xs">
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                </div>
              </div>
            </div>
          </div>
        )}
        
          <div ref={chatEndRef} />
        </div>
      )}

      {/* Chat Input - Always visible */}
      <div className="bg-card border-t border-border">
        {/* Expand/Collapse Button */}
        {!expanded && (
          <div className="flex items-center justify-center py-2 border-b border-border">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => onToggleExpanded?.(true)}
              className="text-muted-foreground hover:text-foreground"
              data-testid="expand-chat"
            >
              <ChevronUp className="h-4 w-4 mr-2" />
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-gradient-to-br from-primary to-primary/80 rounded-sm flex items-center justify-center">
                  <Bot className="h-2 w-2 text-primary-foreground" />
                </div>
                <span className="text-sm font-medium">PM Agent</span>
              </div>
            </Button>
          </div>
        )}
        
        <div className="p-4">
          <div className="flex items-end space-x-3">
            <div className="flex-1 relative">
              {/* Slash Command Autocomplete */}
              {showSlashCommands && expanded && (
                <div className="absolute bottom-full left-0 right-0 mb-2 bg-card border border-border rounded-lg shadow-lg z-10">
                  <div className="p-2 border-b border-border">
                    <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                      <Terminal className="h-3 w-3" />
                      <span>Slash Commands</span>
                    </div>
                  </div>
                  <div className="max-h-32 overflow-y-auto">
                    {getSlashCommandSuggestions().map((suggestion, index) => (
                      <button
                        key={suggestion.cmd}
                        className="w-full text-left p-2 hover:bg-muted/50 transition-colors"
                        onClick={() => {
                          setInput(suggestion.cmd + ' ');
                          setShowSlashCommands(false);
                        }}
                        data-testid={`slash-command-${suggestion.cmd.slice(1)}`}
                      >
                        <div className="font-medium text-sm text-foreground">{suggestion.cmd}</div>
                        <div className="text-xs text-muted-foreground">{suggestion.desc}</div>
                        <div className="text-xs text-muted-foreground mt-1 font-mono">{suggestion.usage}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              <Textarea
                rows={expanded ? 2 : 1}
                placeholder={
                  isTaskContext 
                    ? `Chat about ${selectedTask?.title} or use /commands...`
                    : expanded 
                    ? "Type your message to the PM agent or use /commands..."
                    : "Ask PM agent anything..."
                }
                className="resize-none min-h-[40px]"
                value={input}
                onChange={(e) => handleInputChange(e.target.value)}
                onKeyPress={handleKeyPress}
                onFocus={() => !expanded && onToggleExpanded?.(true)}
                onBlur={() => setTimeout(() => setShowSlashCommands(false), 200)}
                data-testid="chat-input"
              />
            </div>
            <Button
              onClick={handleSendMessage}
              disabled={sendMessageMutation.isPending || !input.trim()}
              data-testid="send-message"
              size={expanded ? "default" : "sm"}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          
          {expanded && (
            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                <div className="flex items-center space-x-1">
                  <span>PM agent will coordinate with</span>
                  <Badge variant="secondary" className="h-4 w-4 p-0 bg-blue-500 text-white text-xs">G</Badge>
                  <Badge variant="secondary" className="h-4 w-4 p-0 bg-green-500 text-white text-xs">C</Badge>
                  <Badge variant="secondary" className="h-4 w-4 p-0 bg-purple-500 text-white text-xs">Cl</Badge>
                </div>
              </div>
              <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                {input.startsWith('/') && (
                  <div className="flex items-center space-x-1">
                    <Terminal className="h-3 w-3" />
                    <span>Slash command mode</span>
                  </div>
                )}
                <div className="flex items-center space-x-1">
                  <span>Auto-merge threshold:</span>
                  <span className="font-medium">85%</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
