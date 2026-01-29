import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

import { Message } from "../types";

import { UserIcon, BotIcon } from "./icons";

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex w-full mb-6 ${isUser ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-2 duration-300`}
    >
      <div
        className={`flex max-w-[85%] md:max-w-[75%] ${isUser ? "flex-row-reverse" : "flex-row"} items-start gap-3`}
      >
        <div
          className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isUser ? "bg-blue-600" : "bg-zinc-800 border border-zinc-700"}`}
        >
          {isUser ? (
            <UserIcon className="text-white w-4 h-4" />
          ) : (
            <BotIcon className="text-blue-400 w-4 h-4" />
          )}
        </div>

        <div
          className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
        >
          <div
            className={`px-4 py-2.5 rounded-2xl whitespace-pre-wrap text-sm leading-relaxed ${
              isUser
                ? "bg-blue-600 text-white rounded-tr-none"
                : "bg-zinc-300 border border-zinc-800 text-zinc-200 rounded-tl-none shadow-sm"
            }`}
          >
            {message.text ? (
              <ReactMarkdown
                rehypePlugins={[rehypeHighlight]}
                remarkPlugins={[remarkGfm]}
              >
                {message.text}
              </ReactMarkdown>
            ) : (
              <div className="flex space-x-1 py-2">
                <div
                  className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce"
                  style={{ animationDelay: "0ms" }}
                />
                <div
                  className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce"
                  style={{ animationDelay: "150ms" }}
                />
                <div
                  className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce"
                  style={{ animationDelay: "300ms" }}
                />
              </div>
            )}
          </div>
          {/* 显示 token 信息 */}
          {message.tokenInfo && !message.error && (
            <div style={{ fontSize: "0.8em", color: "#666", marginTop: "4px" }}>
              📊 Tokens: 输入 {message.tokenInfo.prompt} + 输出{" "}
              {message.tokenInfo.completion} = 总计 {message.tokenInfo.total}
            </div>
          )}
          {message.sources && (
            <div
              style={{
                fontSize: "0.85em",
                color: "#555",
                marginTop: "6px",
                borderLeft: "3px solid #ddd",
                paddingLeft: "8px",
              }}
            >
              <strong>参考来源：</strong>
              {message.sources.map((src, i) => (
                <div key={i}>
                  • 《{src.title}》第 {src.link} 页
                </div>
              ))}
            </div>
          )}
          <span className="text-[10px] text-zinc-500 mt-1 px-1">
            {new Date(message.timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
