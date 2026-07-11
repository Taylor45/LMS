export interface DocumentSource {
  id: string;
  name: string;
  type: 'file' | 'pasted';
  content: string;
  charCount: number;
  uploadedAt: string;
}

export interface Chatbot {
  id: string;
  name: string;
  description: string;
  systemInstruction: string;
  accentColor: string; // e.g. 'indigo', 'emerald', 'amber', 'rose', 'violet', 'sky'
  welcomeMessage: string;
  enableThinking: boolean; // Thinking mode flag (uses gemini-3.1-pro-preview with HIGH thinking level)
  documents: DocumentSource[];
  avatar: string; // lucide-react icon name e.g. 'GraduationCap', 'BookOpen', 'Brain', 'Compass', 'Atom'
  createdAt: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  isThinking?: boolean;
}
