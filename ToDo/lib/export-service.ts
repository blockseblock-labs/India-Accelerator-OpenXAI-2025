export interface ExportData {
  timestamp: string
  messages: Array<{
    id: string
    role: "user" | "assistant"
    content: string
    timestamp: string
  }>
  metadata: {
    totalMessages: number
    exportedAt: string
    version: string
  }
}

export class ExportService {
  static exportAsJSON(messages: any[]): void {
    const exportData: ExportData = {
      timestamp: new Date().toISOString(),
      messages: messages.map((msg) => ({
        id: msg.id,
        role: msg.role,
        content: msg.content,
        timestamp: msg.timestamp.toISOString(),
      })),
      metadata: {
        totalMessages: messages.length,
        exportedAt: new Date().toISOString(),
        version: "1.0.0",
      },
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `futuristic-chat-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  static exportAsMarkdown(messages: any[]): void {
    let markdown = "# Futuristic AI Chat Export\n\n"
    markdown += `**Exported:** ${new Date().toLocaleString()}\n`
    markdown += `**Total Messages:** ${messages.length}\n\n---\n\n`

    messages.forEach((message, index) => {
      const role = message.role === "user" ? "🧑 **You**" : "🤖 **AI Assistant**"
      const timestamp = new Date(message.timestamp).toLocaleString()

      markdown += `## ${role}\n`
      markdown += `*${timestamp}*\n\n`
      markdown += `${message.content}\n\n---\n\n`
    })

    const blob = new Blob([markdown], { type: "text/markdown" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `futuristic-chat-${new Date().toISOString().split("T")[0]}.md`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }
}
