import { useEffect, useRef, useState } from "react";
import {
  Button,
  Textarea,
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  ScrollShadow,
  Divider,
  Tooltip,
  Card,
  CardBody,
} from "@heroui/react";

import ChatMessage from "../components/chat-message";
import {
  SendIcon,
  SquareIcon,
  TrashIcon,
  PlusIcon,
  BotIcon,
} from "../components/icons";

import { Message } from "@/types";
import { ThemeSwitch } from "@/components/theme-switch";

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Refs for managing stream termination and scrolling
  const stopGeneratingRef = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll when messages update
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Adjust textarea height
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "inherit";
      const scrollHeight = textareaRef.current.scrollHeight;

      textareaRef.current.style.height = `${Math.min(scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleSend = async () => {
    if (!input.trim() || isGenerating) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      text: input,
      timestamp: Date.now(),
    };

    const botPlaceholder: Message = {
      id: (Date.now() + 1).toString(),
      role: "model",
      text: "",
      timestamp: Date.now(),
    };

    const currentHistory = [...messages];

    setMessages((prev) => [...prev, userMessage, botPlaceholder]);
    setInput("");
    setIsGenerating(true);
    stopGeneratingRef.current = false;
    setError(null);

    try {
      //   const stream = geminiService.sendMessageStream(
      //     userMessage.text,
      //     currentHistory,
      //   );
      //   let accumulatedText = "";
      //   for await (const chunk of stream) {
      //     if (stopGeneratingRef.current) {
      //       break;
      //     }
      //     accumulatedText += chunk;
      //     setMessages((prev) => {
      //       const newMessages = [...prev];
      //       const lastMsg = newMessages[newMessages.length - 1];
      //       if (lastMsg.role === "model") {
      //         lastMsg.text = accumulatedText;
      //       }
      //       return newMessages;
      //     });
      //   }
    } catch (err: any) {
      setError(err?.message || "Something went wrong. Please try again.");
      console.error(err);
    } finally {
      setIsGenerating(false);
      stopGeneratingRef.current = false;
    }
  };

  const handleStop = () => {
    stopGeneratingRef.current = true;
    setIsGenerating(false);
  };

  const handleClear = () => {
    if (window.confirm("Are you sure you want to clear this conversation?")) {
      setMessages([]);
      setError(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex h-screen bg-background text-foreground transition-colors duration-300">
      {/* Sidebar - Desktop Only */}
      <aside className="hidden md:flex w-72 flex-col border-r border-divider bg-content1/30">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 text-primary-foreground">
              <BotIcon className="w-6 h-6" />
            </div>
            <span className="font-bold text-xl tracking-tight">Fly Chat</span>
          </div>

          <Button
            className="w-full justify-start gap-3 h-12 rounded-xl"
            color="primary"
            startContent={<PlusIcon />}
            variant="flat"
            onPress={handleClear}
          >
            New Conversation
          </Button>
        </div>

        <ScrollShadow className="flex-1 px-4">
          <div className="text-[11px] font-bold text-default-400 uppercase tracking-widest px-2 mb-4">
            Recent History
          </div>
          <div className="space-y-1">
            {messages.length > 0 && (
              <div className="px-3 py-3 rounded-xl bg-content2 border border-divider text-sm truncate cursor-default">
                {messages[0].text.substring(0, 40)}...
              </div>
            )}
            {messages.length === 0 && (
              <div className="px-3 py-8 text-center text-xs text-default-400 italic">
                No recent messages
              </div>
            )}
          </div>
        </ScrollShadow>

        <div className="p-4 mt-auto">
          <Divider className="mb-4" />
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-secondary to-primary" />
              <div className="text-xs font-semibold">Fly User</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative min-w-0">
        <Navbar
          isBordered
          className="bg-background/70 backdrop-blur-lg"
          maxWidth="full"
        >
          <NavbarBrand className="md:hidden flex gap-2">
            <BotIcon className="text-primary w-6 h-6" />
            <span className="font-bold">FLY Chat</span>
          </NavbarBrand>

          <NavbarContent className="hidden md:flex" justify="center">
            <NavbarItem>
              <div className="px-3 py-1 rounded-full bg-content2 text-[12px] font-medium border border-divider">
                Gemini 3 Flash • Streaming Enabled
              </div>
            </NavbarItem>
          </NavbarContent>

          <NavbarContent justify="end">
            <NavbarItem>
              <Tooltip content="Clear History">
                <Button
                  isIconOnly
                  color="danger"
                  variant="light"
                  onPress={handleClear}
                >
                  <TrashIcon />
                </Button>
              </Tooltip>
            </NavbarItem>
            <NavbarItem style={{ lineHeight: 1 }}>
              <ThemeSwitch />
            </NavbarItem>
          </NavbarContent>
        </Navbar>

        {/* Messages List */}
        <ScrollShadow ref={scrollRef} className="flex-1 px-4 md:px-12 py-8">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center max-w-2xl mx-auto">
              <div className="w-20 h-20 bg-primary/10 rounded-[2rem] flex items-center justify-center mb-8 animate-pulse">
                <BotIcon className="text-primary w-10 h-10" />
              </div>
              <h1 className="text-4xl font-extrabold mb-4 tracking-tight">
                Ready to assist.
              </h1>
              <p className="text-default-500 text-center text-lg max-w-md leading-relaxed">
                Powered by Ollama. Experience fast, fluid AI conversations with
                HeroUI aesthetics.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-12 w-full">
                {[
                  { label: "Design a landing page", icon: "🎨" },
                  { label: "Help me debug React code", icon: "💻" },
                  { label: "Summarize a long article", icon: "📄" },
                  { label: "Write a professional email", icon: "📧" },
                ].map((item) => (
                  <Button
                    key={item.label}
                    className="h-auto py-4 px-5 justify-start gap-4 border-divider hover:border-primary/50 transition-all text-default-700"
                    variant="bordered"
                    onPress={() => setInput(item.label)}
                  >
                    <span className="text-xl">{item.icon}</span>
                    <span className="text-sm font-medium">{item.label}</span>
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto w-full">
              {messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
              ))}
              {error && (
                <Card className="bg-danger-50 border-danger-200 border mt-4">
                  <CardBody className="text-danger py-2 px-4 text-xs font-medium flex items-center gap-2">
                    ⚠️ {error}
                  </CardBody>
                </Card>
              )}
            </div>
          )}
        </ScrollShadow>

        {/* Input Bar */}
        <footer className="p-4 md:p-10 pt-0 bg-gradient-to-t from-background via-background to-transparent">
          <div className="max-w-4xl mx-auto">
            <div className="relative flex flex-col gap-2 p-2 rounded-[1.5rem] bg-content1 border border-divider shadow-2xl focus-within:border-primary/50 transition-colors">
              <Textarea
                className="w-full"
                classNames={{
                  input: "text-base py-3 px-2",
                  inputWrapper:
                    "bg-transparent shadow-none border-none hover:bg-transparent focus-within:!bg-transparent",
                }}
                maxRows={8}
                minRows={1}
                placeholder="Ask me anything..."
                value={input}
                variant="flat"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                onValueChange={setInput}
              />

              <div className="flex justify-between items-center px-2 pb-1">
                <div className="flex gap-1">
                  <Button
                    isIconOnly
                    className="text-default-400"
                    color="default"
                    size="sm"
                    variant="light"
                  >
                    <span className="text-lg">📎</span>
                  </Button>
                  <Button
                    isIconOnly
                    className="text-default-400"
                    color="default"
                    size="sm"
                    variant="light"
                  >
                    <span className="text-lg">📸</span>
                  </Button>
                </div>

                <div className="flex items-center gap-2">
                  {isGenerating ? (
                    <Button
                      className="font-bold gap-2 pr-3"
                      color="default"
                      radius="full"
                      size="sm"
                      variant="flat"
                      onPress={handleStop}
                    >
                      <SquareIcon className="w-3 h-3 fill-current" />
                      Stop
                    </Button>
                  ) : (
                    <Button
                      className={`font-bold transition-all ${!input.trim() ? "opacity-40" : "shadow-lg shadow-primary/30"}`}
                      color="primary"
                      disabled={!input.trim()}
                      radius="full"
                      size="md"
                      onPress={handleSend}
                    >
                      <SendIcon className="w-4 h-4" />
                      Send
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <p className="mt-4 text-[10px] text-default-400 text-center tracking-wide">
              FLY CHAT V3 • GEMINI 3 FLASH ENGINE • OPEN ACCESS
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
