"use client";
import { useState } from "react";
import { MessageSquare, Send, Search, Clock } from "lucide-react";

export default function MessagesPage() {
  const [messages] = useState([
    {
      id: 1,
      sender: "TechCorp Inc.",
      avatar: "TC",
      lastMessage: "We'd like to schedule an interview with you",
      timestamp: "2 hours ago",
      unread: 2,
      conversation: [
        {
          id: 1,
          author: "TechCorp Inc.",
          text: "Hi John, thanks for applying to our Senior React Developer position",
          time: "Jan 15, 2024",
          isOwn: false,
        },
        {
          id: 2,
          author: "You",
          text: "Thank you! I'm very interested in the role",
          time: "Jan 15, 2024",
          isOwn: true,
        },
        {
          id: 3,
          author: "TechCorp Inc.",
          text: "We'd like to schedule an interview with you",
          time: "Today",
          isOwn: false,
        },
      ],
    },
    {
      id: 2,
      sender: "DesignStudio",
      avatar: "DS",
      lastMessage: "Your application is under review",
      timestamp: "1 day ago",
      unread: 0,
      conversation: [],
    },
    {
      id: 3,
      sender: "StartupXYZ",
      avatar: "SX",
      lastMessage: "Thank you for your interest in our company",
      timestamp: "3 days ago",
      unread: 0,
      conversation: [],
    },
  ]);

  const [selectedMessage, setSelectedMessage] = useState(messages[0]);
  const [replyText, setReplyText] = useState("");

  const handleSendReply = () => {
    if (replyText.trim()) {
      setReplyText("");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Messages
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Communicate with recruiters and companies
        </p>
      </div>

      {/* Messages Container */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden h-screen max-h-[600px] flex">
        {/* Messages List */}
        <div className="w-full md:w-64 border-r border-gray-200 dark:border-gray-700 flex flex-col">
          {/* Search */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search messages..."
                className="w-full pl-10 pr-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto">
            {messages.map((msg) => (
              <button
                key={msg.id}
                onClick={() => setSelectedMessage(msg)}
                className={`w-full text-left p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${
                  selectedMessage?.id === msg.id
                    ? "bg-red-50 dark:bg-red-900/20"
                    : ""
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {msg.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-medium text-gray-900 dark:text-white truncate">
                        {msg.sender}
                      </h3>
                      {msg.unread > 0 && (
                        <span className="bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0">
                          {msg.unread}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                      {msg.lastMessage}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="hidden md:flex flex-1 flex-col">
          {selectedMessage ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white font-bold text-sm">
                  {selectedMessage.avatar}
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    {selectedMessage.sender}
                  </h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Active now
                  </p>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {selectedMessage.conversation.length > 0 ? (
                  selectedMessage.conversation.map((chat) => (
                    <div
                      key={chat.id}
                      className={`flex ${
                        chat.isOwn ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-xs px-4 py-2 rounded-lg ${
                          chat.isOwn
                            ? "bg-red-600 text-white"
                            : "bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white"
                        }`}
                      >
                        <p className="text-sm">{chat.text}</p>
                        <p className="text-xs opacity-75 mt-1">{chat.time}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-600 dark:text-gray-400">
                    <p className="text-sm">No messages yet</p>
                  </div>
                )}
              </div>

              {/* Input */}
              <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") handleSendReply();
                    }}
                    placeholder="Type your message..."
                    className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                  />
                  <button
                    onClick={handleSendReply}
                    className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-gray-600 dark:text-gray-400">
                Select a message to view
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
