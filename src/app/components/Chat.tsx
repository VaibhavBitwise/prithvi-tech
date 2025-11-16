"use client";

import React, { useState, useRef } from "react";
import { Send, Loader2, Image as ImageIcon, X } from "lucide-react";
import ReactMarkdown from "react-markdown";

import { useChat } from "ai/react";

interface ChatProps {
  context: string;
}

export function Chat({ context }: ChatProps) {
  const { messages, input, handleInputChange, handleSubmit, isLoading } =
    useChat({
      initialMessages: [
        {
          id: "welcome",
          role: "assistant",
          content:
            "Namaste! I'm your AI assistant for agriculture in India. How can I help you today?",
        },
      ],
      sendExtraMessageFields: true,
    });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [image, setImage] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImage(e.target.files[0]);
      uploadToCloudinary(e.target.files[0]);
    }
  };
  if (isUploading) {
  }

  const uploadToCloudinary = async (file: File) => {
    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const data = await response.json();
      setImageUrl(data.url);
      setIsUploading(false);
      return data.url;
    } catch (error) {
      console.error("Upload error:", error);
      setIsUploading(false);
      return null;
    }
  };
  //   const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  //     e.preventDefault();
  //     let uploadedImageUrl = imageUrl;

  //     if (image && !imageUrl) {
  //       uploadedImageUrl = await uploadToCloudinary(image);
  //     }

  //     if (uploadedImageUrl) {
  //       handleSubmit(e, {
  //         data: { imageUrl: uploadedImageUrl },
  //       });

  //       // Reset image state after submission
  //       setImage(null);
  //       setImageUrl(null);
  //       if (fileInputRef.current) {
  //         fileInputRef.current.value = "";
  //       }
  //     } else {
  //       handleSubmit(e);
  //       setImage(null);
  //       setImageUrl(null);
  //       if (fileInputRef.current) {
  //         fileInputRef.current.value = "";
  //       }
  //     }
  //   };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[80%] rounded-lg p-4 ${
                message.role === "user"
                  ? "bg-olive-600/30 text-gray-100"
                  : "bg-gray-700 text-gray-100"
              }`}
            >
              {/* {message.imageUrl && (
                <img
                  src={message.imageUrl}
                  alt="Uploaded content"
                  className="max-w-full h-auto rounded-lg mb-2"
                />
              )} */}
              <ReactMarkdown className="prose prose-invert prose-sm max-w-none">
                {message.content}
              </ReactMarkdown>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-700 rounded-lg p-4">
              <Loader2 className="w-5 h-5 animate-spin text-olive-400" />
            </div>
          </div>
        )}
      </div>
      <form
        onSubmit={handleSubmit}
        className="p-4 border-t border-olive-600/20"
      >
        {imageUrl && (
          <div className="mb-4 relative inline-block">
            <img src={imageUrl} alt="Preview" className="max-h-32 rounded-lg" />
            <button
              type="button"
              onClick={() => setImageUrl(null)}
              className="absolute -top-2 -right-2 p-1 bg-gray-800 rounded-full text-gray-400 hover:text-gray-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        <div className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={handleInputChange}
            placeholder={`Ask about ${context}...`}
            className="flex-1 bg-gray-700 text-gray-100 rounded-lg border border-olive-600/20 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-olive-500 placeholder-gray-400"
            disabled={isLoading}
          />
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageChange}
            accept="image/*"
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="bg-gray-700 text-gray-300 rounded-lg px-4 py-2 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-olive-500 disabled:opacity-50 disabled:cursor-not-allowed border border-olive-600/20"
          >
            <ImageIcon className="w-5 h-5" />
          </button>
          <button
            type="submit"
            disabled={isLoading || (!input.trim() && !imageUrl)}
            className="bg-olive-600 text-white rounded-lg px-4 py-2 hover:bg-olive-700 focus:outline-none focus:ring-2 focus:ring-olive-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>
         
    </div>
  );
}
