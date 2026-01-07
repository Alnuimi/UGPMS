export interface RoomDto {
  id: string
  name: string
  location?: string
  capacity: number
  availableFrom?: string // TimeOnly format "HH:mm:ss"
  availableTo?: string // TimeOnly format "HH:mm:ss"
  isActive: boolean
}

