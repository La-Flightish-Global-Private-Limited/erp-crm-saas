"use client"

import { useState, useEffect } from "react"


import { getCurrentUser } from "@/lib/auth"
import { Modal } from "@/components/ui/modal"
import { AdvancedFilters, type FilterField, type FilterValues } from "@/components/ui/advanced-filters"
import { DataViewControls, sortData, applyFilters, type SortConfig } from "@/components/ui/data-view"
import { DynamicForm, type DynamicField } from "@/components/ui/dynamic-form"
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload"
  getMessages,
  getMessageThreads,
  updateMessage,
  saveMessage,
  type Message,
  type MessageThread,
  type MessageChannel,
  type MessageStatus,
  getChannelIcon,
  getChannelColor,
} from "@/lib/inbox"

export default function InboxPage() {
  const [user, setUser] = useState(getCurrentUser())
  const [threads, setThreads] = useState<MessageThread[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [selectedThread, setSelectedThread] = useState<MessageThread | null>(null)
  const [filterChannel, setFilterChannel] = useState<MessageChannel | "all">("all")
  const [filterStatus, setFilterStatus] = useState<MessageStatus | "all">("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [showReplyModal, setShowReplyModal] = useState(false)
  const [replyBody, setReplyBody] = useState("")

  useEffect(() => {
    if (user) {
      loadData()
    }
  }, [user])

  const loadData = () => {
    if (!user) return
    const allThreads = getMessageThreads(user.tenantId)
    const allMessages = getMessages(user.tenantId)
    setThreads(allThreads)
    setMessages(allMessages)
  }

  const filteredThreads = threads.filter((thread) => {
    if (filterChannel !== "all" && thread.channel !== filterChannel) return false
    if (filterStatus !== "all" && thread.status !== filterStatus) return false
    if (
      searchQuery &&
      !thread.lastMessage.fromName.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !thread.lastMessage.body.toLowerCase().includes(searchQuery.toLowerCase())
    )
      return false
    return true
  })

  const threadMessages = selectedThread
    ? messages.filter((m) => m.threadId === selectedThread.id || m.id === selectedThread.id)
    : []

  const handleThreadClick = (thread: MessageThread) => {
    setSelectedThread(thread)
    const threadMsgs = messages.filter((m) => (m.threadId === thread.id || m.id === thread.id) && m.status === "unread")
    threadMsgs.forEach((msg) => {
      updateMessage(msg.id, { status: "read" })
    })
    loadData()
  }

  const handleReply = () => {
    if (!selectedThread || !user || !replyBody.trim()) return

    const newMessage: Message = {
      id: Date.now().toString(),
      channel: selectedThread.channel,
      from: user.email,
      fromName: user.name,
      to: selectedThread.lastMessage.from,
      body: replyBody,
      timestamp: new Date().toISOString(),
      status: "read",
      priority: "normal",
      tags: [],
      threadId: selectedThread.id,
      tenantId: user.tenantId,
    }

    saveMessage(newMessage)
    updateMessage(selectedThread.lastMessage.id, { status: "replied" })
    setReplyBody("")
    setShowReplyModal(false)
    loadData()
  }

  const handleArchive = () => {
    if (!selectedThread) return
    updateMessage(selectedThread.lastMessage.id, { status: "archived" })
    setSelectedThread(null)
    loadData()
  }

  const unreadCount = threads.reduce((sum, t) => sum + t.unreadCount, 0)

  return (
    <div><div className="flex h-[calc(100vh-4rem)]">
        <div className="w-96 border-r border-border-2 flex flex-col bg-card">
          <div className="p-6 border-b border-border-2">
            <h1 className="text-2xl font-semibold text-foreground mb-4">Unified Inbox</h1>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-muted p-4 rounded-lg">
                <div className="text-xs text-foreground/70 mb-1">Total</div>
                <div className="text-2xl font-bold text-foreground">{threads.length}</div>
              </div>
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <div className="text-xs text-blue-600 dark:text-blue-400 mb-1">Unread</div>
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{unreadCount}</div>
              </div>
            </div>

            <input
              type="text"
              placeholder="Search messages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-2-input rounded-lg bg-background text-foreground mb-3 focus:outline-none focus:ring-2 focus:ring-primary"
            />

            <div className="flex gap-2">
              <select
                value={filterChannel}
                onChange={(e) => setFilterChannel(e.target.value as MessageChannel | "all")}
                className="flex-1 px-3 py-2 border border-2-input rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="all">All Channels</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="instagram">Instagram</option>
                <option value="facebook">Facebook</option>
                <option value="email">Email</option>
                <option value="sms">SMS</option>
              </select>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as MessageStatus | "all")}
                className="flex-1 px-3 py-2 border border-2-input rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="all">All Status</option>
                <option value="unread">Unread</option>
                <option value="read">Read</option>
                <option value="replied">Replied</option>
              </select>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {filteredThreads.length === 0 ? (
              <div className="p-8 text-center">
                <div className="text-4xl mb-3">📭</div>
                <p className="text-foreground/70">No messages found</p>
              </div>
            ) : (
              filteredThreads.map((thread) => (
                <div
                  key={thread.id}
                  onClick={() => handleThreadClick(thread)}
                  className={`p-4 border-b border-border cursor-pointer transition-colors ${
                    selectedThread?.id === thread.id ? "bg-primary/10 border-l-4 border-l-primary" : "hover:bg-muted/50"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-10 h-10 rounded-full ${getChannelColor(thread.channel)} flex items-center justify-center text-white text-xl flex-shrink-0 shadow-sm`}
                    >
                      {getChannelIcon(thread.channel)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-foreground truncate">{thread.lastMessage.fromName}</span>
                        <span className="text-xs text-foreground/60 flex-shrink-0 ml-2">
                          {new Date(thread.lastMessage.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <p className="text-sm text-foreground/70 truncate mb-2 leading-relaxed">
                        {thread.lastMessage.body}
                      </p>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs px-2 py-1 rounded-full font-medium ${
                            thread.status === "unread"
                              ? "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                              : thread.status === "replied"
                                ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                                : "bg-muted text-foreground"
                          }`}
                        >
                          {thread.status}
                        </span>
                        {thread.unreadCount > 0 && (
                          <span className="text-xs bg-blue-500 text-white px-2 py-1 rounded-full font-semibold">
                            {thread.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex-1 flex flex-col bg-background">
          {selectedThread ? (
            <>
              <div className="p-6 bg-card border-b border-border-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-12 h-12 rounded-full ${getChannelColor(selectedThread.channel)} flex items-center justify-center text-white text-2xl shadow-md`}
                    >
                      {getChannelIcon(selectedThread.channel)}
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-foreground">{selectedThread.lastMessage.fromName}</h2>
                      <p className="text-sm text-muted-foreground">
                        {selectedThread.channel.charAt(0).toUpperCase() + selectedThread.channel.slice(1)} •{" "}
                        {selectedThread.messageCount} messages
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowReplyModal(true)}
                      className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-medium transition-colors"
                    >
                      Reply
                    </button>
                    <button
                      onClick={handleArchive}
                      className="px-6 py-2 border border-2-input text-foreground rounded-lg hover:bg-muted font-medium transition-colors"
                    >
                      Archive
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {threadMessages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.from === user?.email ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-2xl ${
                        message.from === user?.email
                          ? "bg-primary text-primary-foreground"
                          : "bg-card text-foreground border border-border"
                      } rounded-lg p-4 shadow-sm`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold text-sm">{message.fromName}</span>
                        <span className="text-xs opacity-70">{new Date(message.timestamp).toLocaleString()}</span>
                      </div>
                      {message.subject && <div className="font-semibold mb-2">{message.subject}</div>}
                      <p className="whitespace-pre-wrap leading-relaxed">{message.body}</p>
                      {message.tags.length > 0 && (
                        <div className="flex gap-1 mt-3 pt-3 border-t border-2-current/20">
                          {message.tags.map((tag) => (
                            <span key={tag} className="text-xs px-2 py-1 rounded bg-current/20">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {showReplyModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                  <div className="bg-card rounded-lg p-8 w-full max-w-2xl shadow-2xl">
                    <h3 className="text-2xl font-semibold text-foreground mb-2">
                      Reply to {selectedThread.lastMessage.fromName}
                    </h3>
                    <p className="text-muted-foreground mb-6">Send a response via {selectedThread.channel}</p>
                    <textarea
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      placeholder="Type your reply..."
                      rows={6}
                      className="w-full px-4 py-3 border border-2-input rounded-lg bg-background text-foreground mb-6 focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <div className="flex justify-end gap-3">
                      <button
                        onClick={() => setShowReplyModal(false)}
                        className="px-6 py-3 border border-2-input text-foreground rounded-lg hover:bg-muted font-medium transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleReply}
                        className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-medium transition-colors"
                      >
                        Send Reply
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="text-6xl mb-4">💬</div>
                <p className="text-xl font-medium text-foreground mb-2">Select a conversation</p>
                <p className="text-foreground/70">Choose a message thread to view and reply</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>)
}
