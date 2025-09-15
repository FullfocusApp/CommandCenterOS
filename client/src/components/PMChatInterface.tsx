import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Send, MoreVertical, Bot, User, ChevronUp, ChevronDown, Maximize2, Minimize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import type { ChatMessage } from "@shared/schema";

interface PMChatInterfaceProps {
  expanded?: boolean;
  onToggleExpanded?: (expanded: boolean) => void;
}

export function PMChatInterface({ expanded = false, onToggleExpanded }: PMChatInterfaceProps) {
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const { data: messages = [] } = useQuery<ChatMessage[]>({
    queryKey: ["/api/chat/messages"],
    refetchInterval: 2000, // Poll for new messages
  });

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
      sendMessageMutation.mutate({
        from: "user",
        text: message,
      });
      setInput("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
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

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  return (
    <div className="h-full bg-background border-t border-border flex flex-col">
      {/* Header - Only show when expanded */}
      {expanded && (
        <div className="p-3 border-b border-border bg-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 bg-gradient-to-br from-primary to-primary/80 rounded-lg flex items-center justify-center">
                <Bot className="h-3 w-3 text-primary-foreground" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">PM Agent</h3>
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-xs text-muted-foreground">Online</span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => onToggleExpanded?.(false)}
                className="text-muted-foreground hover:text-foreground"
                data-testid="minimize-chat"
              >
                <Minimize2 className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" data-testid="chat-options">
                <MoreVertical className="h-4 w-4" />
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
            <div className="flex-1">
              <Textarea
                rows={expanded ? 2 : 1}
                placeholder={expanded ? "Type your message to the PM agent..." : "Ask PM agent anything..."}
                className="resize-none min-h-[40px]"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                onFocus={() => !expanded && onToggleExpanded?.(true)}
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
              <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                <span>Auto-merge threshold:</span>
                <span className="font-medium">85%</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
