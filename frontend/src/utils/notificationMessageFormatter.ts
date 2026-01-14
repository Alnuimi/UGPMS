/**
 * Formats notification messages by converting ISO 8601 dates to local timezone
 * @param message - The notification message that may contain ISO 8601 dates
 * @returns The formatted message with dates converted to local timezone
 */
export function formatNotificationMessage(message: string): string {
  // Regex to match ISO 8601 dates (e.g., 2024-01-15T14:30:00+03:00)
  const isoDateRegex = /(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2})/g
  
  return message.replace(isoDateRegex, (match) => {
    try {
      const date = new Date(match)
      
      // Format date in local timezone with Arabic locale
      const formattedDate = date.toLocaleString('ar-SA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short'
      })
      
      return formattedDate
    } catch (error) {
      // If parsing fails, return the original match
      return match
    }
  })
}

/**
 * Formats notification messages by converting ISO 8601 dates to local timezone (English)
 * @param message - The notification message that may contain ISO 8601 dates
 * @returns The formatted message with dates converted to local timezone
 */
export function formatNotificationMessageEn(message: string): string {
  // Regex to match ISO 8601 dates (e.g., 2024-01-15T14:30:00+03:00)
  const isoDateRegex = /(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2})/g
  
  return message.replace(isoDateRegex, (match) => {
    try {
      const date = new Date(match)
      
      // Format date in local timezone with English locale
      const formattedDate = date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short'
      })
      
      return formattedDate
    } catch (error) {
      // If parsing fails, return the original match
      return match
    }
  })
}

