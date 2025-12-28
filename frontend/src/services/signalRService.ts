import * as signalR from '@microsoft/signalr'
import { NotificationDto } from '../types/notification'

// Use empty string to use relative URL (works with Vite proxy)
// In production, set VITE_API_URL to the actual API URL
const API_BASE_URL = import.meta.env.VITE_API_URL || ''

class SignalRService {
  private connection: signalR.HubConnection | null = null
  private notificationCallbacks: ((notification: NotificationDto) => void)[] = []
  private unreadCountCallbacks: ((count: number) => void)[] = []
  private connectionStateCallbacks: ((state: signalR.HubConnectionState) => void)[] = []
  private maxReconnectAttempts = 5

  async start(accessToken: string): Promise<void> {
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      console.log('SignalR already connected')
      return
    }

    // Stop existing connection if any
    if (this.connection) {
      await this.stop()
    }

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(`${API_BASE_URL}/hubs/notifications`, {
        accessTokenFactory: () => accessToken,
        withCredentials: true
      })
      .withAutomaticReconnect({
        nextRetryDelayInMilliseconds: (retryContext) => {
          // Exponential backoff: 0s, 2s, 4s, 8s, 16s, then null to stop
          if (retryContext.previousRetryCount >= this.maxReconnectAttempts) {
            return null
          }
          return Math.min(1000 * Math.pow(2, retryContext.previousRetryCount), 30000)
        }
      })
      .configureLogging(signalR.LogLevel.Information)
      .build()

    // Set up event handlers
    this.setupEventHandlers()

    try {
      await this.connection.start()
      console.log('SignalR Connected successfully')
      this.notifyConnectionState(signalR.HubConnectionState.Connected)
    } catch (err) {
      console.error('SignalR Connection Error:', err)
      this.notifyConnectionState(signalR.HubConnectionState.Disconnected)
      throw err
    }
  }

  private setupEventHandlers(): void {
    if (!this.connection) return

    // Handle incoming notifications
    this.connection.on('ReceiveNotification', (notification: NotificationDto) => {
      console.log('Received notification:', notification)
      this.notificationCallbacks.forEach(callback => callback(notification))
    })

    // Handle unread count changes
    this.connection.on('UnreadCountChanged', (count: number) => {
      console.log('Unread count changed:', count)
      this.unreadCountCallbacks.forEach(callback => callback(count))
    })

    // Handle reconnecting
    this.connection.onreconnecting((error) => {
      console.log('SignalR Reconnecting...', error)
      this.notifyConnectionState(signalR.HubConnectionState.Reconnecting)
    })

    // Handle reconnected
    this.connection.onreconnected((connectionId) => {
      console.log('SignalR Reconnected:', connectionId)
      this.notifyConnectionState(signalR.HubConnectionState.Connected)
    })

    // Handle close
    this.connection.onclose((error) => {
      console.log('SignalR Connection Closed:', error)
      this.notifyConnectionState(signalR.HubConnectionState.Disconnected)
    })
  }

  async stop(): Promise<void> {
    if (this.connection) {
      try {
        await this.connection.stop()
        console.log('SignalR Disconnected')
      } catch (err) {
        console.error('SignalR Stop Error:', err)
      }
      this.connection = null
    }
  }

  onNotification(callback: (notification: NotificationDto) => void): () => void {
    this.notificationCallbacks.push(callback)
    return () => {
      this.notificationCallbacks = this.notificationCallbacks.filter(cb => cb !== callback)
    }
  }

  onUnreadCountChanged(callback: (count: number) => void): () => void {
    this.unreadCountCallbacks.push(callback)
    return () => {
      this.unreadCountCallbacks = this.unreadCountCallbacks.filter(cb => cb !== callback)
    }
  }

  onConnectionStateChanged(callback: (state: signalR.HubConnectionState) => void): () => void {
    this.connectionStateCallbacks.push(callback)
    return () => {
      this.connectionStateCallbacks = this.connectionStateCallbacks.filter(cb => cb !== callback)
    }
  }

  private notifyConnectionState(state: signalR.HubConnectionState): void {
    this.connectionStateCallbacks.forEach(callback => callback(state))
  }

  getConnectionState(): signalR.HubConnectionState {
    return this.connection?.state ?? signalR.HubConnectionState.Disconnected
  }

  async joinGroup(groupName: string): Promise<void> {
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      await this.connection.invoke('JoinGroup', groupName)
    }
  }

  async leaveGroup(groupName: string): Promise<void> {
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      await this.connection.invoke('LeaveGroup', groupName)
    }
  }
}

// Export singleton instance
export const signalRService = new SignalRService()

