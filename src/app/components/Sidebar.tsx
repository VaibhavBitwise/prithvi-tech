import React from "react";
import { Bot, Cloud, Users, Dog } from "lucide-react";
import { ChatState } from "@/lib/types";

interface SidebarProps {
  isOpen: boolean;
  activeTab: ChatState["activeTab"];
  onTabChange: (tab: ChatState["activeTab"]) => void;
}

export function Sidebar({ isOpen, activeTab }: SidebarProps) {
  const options = [
    { id: "chat" as const, label: "AI Assistant", Icon: Bot, link: "/chat" },

    {
      id: "weather" as const,
      label: "Weather",
      Icon: Cloud,
      link: "http://192.168.161.254/",
    },
    {
      id: "animal" as const,
      label: "Animal detection",
      Icon: Dog,
      link: "http://192.168.161.169/",
    },
    {
      id: "expert" as const,
      label: "Talk to Expert",
      Icon: Users,
      link: "https://agrithon.framer.website/",
    },
  ];

  return (
    <div
      className={`
        ${isOpen ? "w-64" : "w-0"}
        transition-all duration-300 ease-in-out
        bg-gray-800 border-r border-olive-600/20
        overflow-hidden
      `}
    >
      <div className="p-4">
        <div className="space-y-2">
          {options.map(({ id, label, Icon, link }) => (
            <a key={id} href={link}>
              <button
                key={id}
                className={`
                w-full flex items-center space-x-3 px-4 py-3 rounded-lg
                transition-colors duration-200
                ${
                  activeTab === id
                    ? "bg-olive-600/20 text-olive-400"
                    : "text-gray-400 hover:bg-gray-700 hover:text-gray-200"
                }
                `}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{label}</span>
              </button>
            </a>
          ))}
        </div>
      </div>
         
    </div>
  );
}
