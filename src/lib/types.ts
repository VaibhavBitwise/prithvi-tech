export interface Message {
  role: "user" | "assistant";
  content: string;
  imageUrl?: string;
}

export interface ChatState {
  error: string | null;
  activeTab: "chat" | "plant-disease" | "weather" | "expert";
}

export interface SidebarOption {
  id: "chat" | "plant-disease" | "weather" | "expert";
  label: string;
  icon: string;
}
