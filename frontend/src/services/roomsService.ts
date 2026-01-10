import api from './api'
import { RoomDto } from '../types/room'

export interface CreateRoomRequest {
  name: string
  location?: string
  capacity: number
  availableFrom?: string // TimeOnly format "HH:mm:ss"
  availableTo?: string // TimeOnly format "HH:mm:ss"
  isActive?: boolean
}

export interface UpdateRoomRequest {
  id: string
  name: string
  location?: string
  capacity: number
  availableFrom?: string
  availableTo?: string
  isActive: boolean
}

export const roomsService = {
  getAll: async (activeOnly: boolean = false): Promise<RoomDto[]> => {
    const response = await api.get<RoomDto[]>('/Rooms', {
      params: { activeOnly }
    })
    return response.data
  },

  getById: async (id: string): Promise<RoomDto> => {
    const response = await api.get<RoomDto>(`/Rooms/${id}`)
    return response.data
  },

  getAvailableRooms: async (
    dateTime?: string,
    minimumCapacity?: number,
    activeOnly: boolean = true
  ): Promise<RoomDto[]> => {
    const response = await api.get<RoomDto[]>('/Rooms/available', {
      params: {
        dateTime,
        minimumCapacity,
        activeOnly
      }
    })
    return response.data
  },

  create: async (data: CreateRoomRequest): Promise<string> => {
    const response = await api.post<string>('/Rooms', data)
    return response.data
  },

  update: async (id: string, data: Omit<UpdateRoomRequest, 'id'>): Promise<void> => {
    await api.put(`/Rooms/${id}`, { ...data, id })
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/Rooms/${id}`)
  },
}

