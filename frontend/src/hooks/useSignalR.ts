import { useEffect, useState, useCallback } from 'react'
import { HubConnectionState } from '@microsoft/signalr'
import { signalRService } from '../services/signalRService'
import { NotificationDto } from '../types/notification'

export function useSignalR() {
  const [connectionState, setConnectionState] = useState<HubConnectionState>(
    signalRService.getConnectionState()
  )

  // Subscribe to connection state changes
  useEffect(() => {
    const unsubscribe = signalRService.onConnectionStateChanged((state) => {
      setConnectionState(state)
    })

    // Set initial state
    setConnectionState(signalRService.getConnectionState())

    return () => {
      unsubscribe()
    }
  }, [])

  const joinGroup = useCallback(async (groupName: string) => {
    await signalRService.joinGroup(groupName)
  }, [])

  const leaveGroup = useCallback(async (groupName: string) => {
    await signalRService.leaveGroup(groupName)
  }, [])

  return {
    connectionState,
    isConnected: connectionState === HubConnectionState.Connected,
    isConnecting: connectionState === HubConnectionState.Connecting,
    isReconnecting: connectionState === HubConnectionState.Reconnecting,
    joinGroup,
    leaveGroup
  }
}

// Hook for subscribing to notifications
export function useNotificationSubscription(
  onNotification: (notification: NotificationDto) => void
) {
  useEffect(() => {
    const unsubscribe = signalRService.onNotification(onNotification)
    return () => {
      unsubscribe()
    }
  }, [onNotification])
}

// Hook for subscribing to unread count changes
export function useUnreadCountSubscription(
  onUnreadCountChanged: (count: number) => void
) {
  useEffect(() => {
    const unsubscribe = signalRService.onUnreadCountChanged(onUnreadCountChanged)
    return () => {
      unsubscribe()
    }
  }, [onUnreadCountChanged])
}

