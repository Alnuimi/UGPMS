/**
 * Formats notification messages by converting ISO 8601 dates to local timezone
 * @param message - The notification message that may contain ISO 8601 dates
 * @returns The formatted message with dates converted to local timezone
 */
export function formatNotificationMessage(message: string): string {
  // Regex to match ISO 8601 dates with optional milliseconds and timezone
  // Matches: 2024-01-15T14:30:00+03:00 or 2024-01-15T14:30:00.0000000+03:00
  const isoDateRegex = /(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?[+-]\d{2}:\d{2})/g
  
  return message.replace(isoDateRegex, (match) => {
    try {
      const date = new Date(match)
      
      // Use Arabic locale with Gregorian calendar (not Hijri)
      // ar-SA-u-ca-gregory forces Gregorian calendar with Arabic month names
      // The date will automatically be converted to user's local timezone
      const formattedDate = date.toLocaleString('ar-SA-u-ca-gregory', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true, // Use AM/PM format (ص/م)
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
  // Regex to match ISO 8601 dates with optional milliseconds and timezone
  // Matches: 2024-01-15T14:30:00+03:00 or 2024-01-15T14:30:00.0000000+03:00
  const isoDateRegex = /(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?[+-]\d{2}:\d{2})/g
  
  return message.replace(isoDateRegex, (match) => {
    try {
      const date = new Date(match)
      
      // Format date in user's local timezone with English locale
      const formattedDate = date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short',
        calendar: 'gregory' // Force Gregorian calendar
      })
      
      return formattedDate
    } catch (error) {
      // If parsing fails, return the original match
      return match
    }
  })
}

