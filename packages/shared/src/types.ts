// Core Entity Types

export type ContentType = 'text' | 'image' | 'webpage' | 'slideshow' | 'video';
export type KioskStatus = 'online' | 'offline' | 'error';
export type RotationWeight = 'heavy' | 'light';
export type TargetType = 'kiosk' | 'group' | 'all';
export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export interface VideoOptions {
  startTime?: number;
  endTime?: number;
  audio: boolean;
  volume: number;
  loop: boolean;
}

export interface ContentMetadata {
  duration?: number;
  format?: string;
  size?: number;
  thumbnail?: string;
  tags?: string[];
  description?: string;
  width?: number;
  height?: number;
}

export interface Content {
  id: string;
  name: string;
  type: ContentType;
  url?: string;
  filePath?: string;
  metadata: ContentMetadata;
  videoOptions?: VideoOptions;
  createdAt: number;
  updatedAt?: number;
}

export interface KioskCapabilities {
  resolution: string;
  audioSupport: boolean;
  browserVersion: string;
}

export interface KioskConfiguration {
  timezone: string;
  volume: number;
  brightness?: number;
}

export interface Kiosk {
  id: string;
  name: string;
  location?: string;
  groups: string[];
  status: KioskStatus;
  lastSeen: number;
  capabilities?: KioskCapabilities;
  configuration?: KioskConfiguration;
  createdAt: number;
}

export interface KioskGroup {
  id: string;
  name: string;
  description?: string;
  createdAt: number;
}

export interface TimeSlot {
  startTime: string;
  endTime: string;
  days: DayOfWeek[];
  content: string[];
}

export interface ScheduleRotation {
  heavy: string[];
  light: string[];
}

export interface ScheduleWeights {
  heavyWeight: number;
  lightWeight: number;
}

export interface ScheduleTargets {
  kiosks: string[];
  groups: string[];
  all: boolean;
}

export interface Schedule {
  id: string;
  name: string;
  targets: ScheduleTargets;
  rotation?: ScheduleRotation;
  weights?: ScheduleWeights;
  timeSlots?: TimeSlot[];
  active: boolean;
  startDate?: string;
  endDate?: string;
  createdAt: number;
}

export interface LiveDataAuthentication {
  type: 'none' | 'basic' | 'bearer' | 'apikey';
  credentials?: string;
}

export interface LiveDataSource {
  id: string;
  name: string;
  type: 'api' | 'database' | 'rss' | 'custom';
  endpoint: string;
  method: 'GET' | 'POST';
  headers?: Record<string, string>;
  refreshInterval: number;
  dataPath?: string;
  format: 'json' | 'xml' | 'html' | 'text';
  transformation?: string;
  authentication: LiveDataAuthentication;
  createdAt: number;
}

// WebSocket Message Types

export type MessageType =
  | 'REGISTER'
  | 'HEARTBEAT'
  | 'CONTENT_UPDATE'
  | 'SCHEDULE_UPDATE'
  | 'COMMAND'
  | 'LOG'
  | 'ACK';

export interface WebSocketMessage<T = any> {
  type: MessageType;
  payload: T;
  timestamp: number;
}

export interface RegisterPayload {
  kioskId: string;
  name: string;
  capabilities: KioskCapabilities;
}

export interface HeartbeatPayload {
  kioskId: string;
  status: KioskStatus;
  currentContent?: string;
  error?: string;
}

export interface ContentUpdatePayload {
  contentId: string;
  action: 'add' | 'update' | 'delete';
}

export interface ScheduleUpdatePayload {
  scheduleId: string;
  schedule: Schedule;
}

export interface CommandPayload {
  command: 'reboot' | 'clear_cache' | 'refresh' | 'update_config';
  params?: any;
}

export interface LogPayload {
  kioskId: string;
  level: 'info' | 'warning' | 'error';
  message: string;
  timestamp: number;
}

// API Request/Response Types

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ContentUploadRequest {
  name: string;
  type: ContentType;
  metadata?: Partial<ContentMetadata>;
  videoOptions?: Partial<VideoOptions>;
}

export interface ScheduleCreateRequest {
  name: string;
  targets: ScheduleTargets;
  rotation?: ScheduleRotation;
  weights?: ScheduleWeights;
  timeSlots?: TimeSlot[];
  startDate?: string;
  endDate?: string;
}

export interface KioskRegistrationRequest {
  id: string;
  name: string;
  capabilities: KioskCapabilities;
}

// Display Kiosk Types

export interface DisplayContent {
  content: Content;
  duration: number;
  liveData?: Record<string, any>;
}

export interface PlaybackSchedule {
  items: DisplayContent[];
  currentIndex: number;
  lastUpdate: number;
}

// Analytics Types

export interface PlaybackLog {
  id: string;
  kioskId: string;
  contentId: string;
  startTime: number;
  endTime: number;
  duration: number;
}

export interface ContentStats {
  contentId: string;
  playCount: number;
  totalDuration: number;
  lastPlayed: number;
}

export interface KioskUptime {
  kioskId: string;
  onlineTime: number;
  offlineTime: number;
  uptimePercentage: number;
}
