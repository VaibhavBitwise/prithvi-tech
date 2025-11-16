"use client";
import React, { useState } from "react";
import { Bot, Leaf, Cloud, Users, Menu } from "lucide-react";
import { ChatState } from "@/lib/types";
import { Sidebar } from "../components/Sidebar";
import { Chat } from "../components/Chat";

function App() {
  const [chatState, setChatState] = useState<ChatState>({
    error: null,
    activeTab: "chat",
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  //   e.preventDefault();
  //   let uploadedImageUrl = imageUrl;

  //   if (image && !imageUrl) {
  //     uploadedImageUrl = await uploadToCloudinary(image);
  //   }

  //   if (uploadedImageUrl) {
  //     handleSubmit(e, {
  //       data: { imageUrl: uploadedImageUrl },
  //     });

  //     // Reset image state after submission
  //     setImage(null);
  //     setImageUrl(null);
  //     if (fileInputRef.current) {
  //       fileInputRef.current.value = "";
  //     }
  //   } else {
  //     handleSubmit(e);
  //     setImage(null);
  //     setImageUrl(null);
  //     if (fileInputRef.current) {
  //       fileInputRef.current.value = "";
  //     }
  //   }
  // };
  const handleTabChange = (tab: ChatState["activeTab"]) => {
    setChatState((prev) => ({
      ...prev,
      activeTab: tab,
      messages: [],
    }));
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex">
      <Sidebar
        isOpen={isSidebarOpen}
        activeTab={chatState.activeTab}
        onTabChange={handleTabChange}
      />

      <div className="flex-1 flex flex-col">
        <header className="bg-gray-800 shadow-lg border-b border-olive-600/20">
          <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 rounded-lg hover:bg-gray-700 transition-colors"
              >
                <Menu className="w-6 h-6 text-olive-400" />
              </button>
              <div className="flex items-center space-x-2">
                {chatState.activeTab === "chat" && (
                  <Bot className="w-8 h-8 text-olive-400" />
                )}
                {chatState.activeTab === "plant-disease" && (
                  <Leaf className="w-8 h-8 text-olive-400" />
                )}
                {chatState.activeTab === "weather" && (
                  <Cloud className="w-8 h-8 text-olive-400" />
                )}
                {chatState.activeTab === "expert" && (
                  <Users className="w-8 h-8 text-olive-400" />
                )}
                <h1 className="text-2xl font-bold text-gray-100">
                  {chatState.activeTab === "chat" && "Reddix Assistant"}
                  {chatState.activeTab === "plant-disease" &&
                    "Plant Disease Monitoring"}
                  {chatState.activeTab === "weather" && "Weather Monitoring"}
                  {chatState.activeTab === "expert" && "Talk to an Expert"}
                </h1>
              </div>
              <div className="w-6" /> {/* Spacer for alignment */}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4">
          <div className="bg-gray-800 rounded-lg shadow-xl h-[calc(100vh-8rem)] border border-olive-600/20">
            <Chat context={chatState.activeTab} />
          </div>
          {chatState.error && (
            <div className="mt-4 p-4 bg-red-900/50 text-red-200 rounded-lg border border-red-700">
              {chatState.error}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
