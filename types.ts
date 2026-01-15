
export enum AppView {
  DASHBOARD = 'DASHBOARD',
  VOICE_HUB = 'VOICE_HUB',
  CYBER_TOOLS = 'CYBER_TOOLS',
  SETUP_GUIDE = 'SETUP_GUIDE',
  KNOWLEDGE_BASE = 'KNOWLEDGE_BASE',
  INTEL_CHAT = 'INTEL_CHAT',
  VISION_SCAN = 'VISION_SCAN',
  SEARCH_PORTAL = 'SEARCH_PORTAL'
}

export interface CyberTool {
  id: string;
  name: string;
  category: string;
  description: string;
  commandSnippet: string;
  utility: string;
}

export interface KnowledgeItem {
  id: string;
  title: string;
  category: 'FIRMWARE' | 'LINUX' | 'AI' | 'HARDWARE';
  content: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  id: string;
}

export interface SearchResult {
  text: string;
  sources: {
    web?: {
      uri: string;
      title: string;
    }
  }[];
}
