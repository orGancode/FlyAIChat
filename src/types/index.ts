import { SVGProps } from "react";

export type IconSvgProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

export type Role = 'user' | 'model';
export interface Message {
  id: string;
  role: Role;
  text: string;
  timestamp: number;
  error?: boolean;
  tokenInfo?: {
    prompt: number;
    completion: number;
    total: number;
  };
  sources?: Array<{
    title: string;
    link: string;
  }>;
}

interface IChatMessage {
  date: string;
  title: string;
  messages: Array<{
    role: string;
    content: string;
    error?: string | null | boolean;
    tokenInfo?: { prompt: string, completion: string, total: string } | null;
    sources?: Array<{ source: string, page: number }>;
  }>;
}

export interface ChatSession {
  id: string;
  date: string;
  title: string;
  messages: Message[];
  createdAt: number;
}
