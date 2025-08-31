export function parseWhatsAppChat(chatText) {
  // Remove BOM if present
  const cleanText = chatText.replace(/^\uFEFF/, '')
  
  const lines = cleanText.split('\n')
  const messages = []
  let currentMessage = null
  
  // Regex patterns for different WhatsApp export formats
  const patterns = [
    // Pattern 1: [DD/MM/YY, HH:MM:SS] Name: Message
    /^\[(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s?[AP]M)?)\]\s*([^:]+?):\s*(.*)/,
    // Pattern 2: DD/MM/YY, HH:MM - Name: Message
    /^(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s?[AP]M)?)\s*-\s*([^:]+?):\s*(.*)/,
    // Pattern 3: DD/MM/YYYY HH:MM - Name: Message
    /^(\d{1,2}\/\d{1,2}\/\d{4})\s+(\d{1,2}:\d{2}(?::\d{2})?)\s*-\s*([^:]+?):\s*(.*)/
  ]
  
  for (const line of lines) {
    let matched = false
    
    for (const pattern of patterns) {
      const match = line.match(pattern)
      if (match) {
        // Save previous message
        if (currentMessage) {
          messages.push(currentMessage)
        }
        
        // Start new message
        currentMessage = {
          date: match[1],
          time: match[2],
          sender: match[3].trim(),
          message: match[4].trim()
        }
        matched = true
        break
      }
    }
    
    // If no pattern matched and we have a current message, it's a continuation
    if (!matched && currentMessage && line.trim()) {
      currentMessage.message += ' ' + line.trim()
    }
  }
  
  // Add the last message
  if (currentMessage) {
    messages.push(currentMessage)
  }
  
  return messages
}

export function formatChatForAI(messages) {
  if (!messages || messages.length === 0) {
    return "No valid messages found in the chat export."
  }
  
  // Group messages by sender
  const senderStats = {}
  let formattedChat = "WhatsApp Chat Analysis:\n\n"
  
  // Add basic statistics
  messages.forEach(msg => {
    if (!senderStats[msg.sender]) {
      senderStats[msg.sender] = 0
    }
    senderStats[msg.sender]++
  })
  
  formattedChat += `Participants: ${Object.keys(senderStats).join(', ')}\n`
  formattedChat += `Total Messages: ${messages.length}\n`
  formattedChat += `Date Range: ${messages[0]?.date} to ${messages[messages.length - 1]?.date}\n\n`
  
  formattedChat += "Chat Messages:\n"
  formattedChat += "=" .repeat(50) + "\n"
  
  // Include a reasonable sample of messages (max 100 to avoid token limits)
  const sampleSize = Math.min(messages.length, 100)
  const step = Math.max(1, Math.floor(messages.length / sampleSize))
  
  for (let i = 0; i < messages.length; i += step) {
    const msg = messages[i]
    formattedChat += `[${msg.date} ${msg.time}] ${msg.sender}: ${msg.message}\n`
  }
  
  return formattedChat
}
