// User & Authentication Types
export type UserRole = 'ADMIN' | 'MANAGER' | 'MEMBER';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// Project & Campaign Types
export type ProjectStatus = 'ACTIVE' | 'COMPLETED' | 'ON_HOLD' | 'CANCELLED';
export type PaymentStatus = 'PENDING' | 'MOBILIZATION' | 'BALANCE' | 'PAID';
export type DeliveryStatus = 'NOT_STARTED' | 'ONGOING' | 'DELIVERED';

export interface Project {
  id: string;
  name: string;
  description?: string;
  clientName: string;
  status: ProjectStatus;
  paymentStatus: PaymentStatus;
  deliveryStatus: DeliveryStatus;
  budget?: number;
  startDate?: string;
  endDate?: string;
  createdBy: User;
  members: User[];
  createdAt: string;
  updatedAt: string;
}

// Task Types
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'COMPLETED';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type TaskLabel = 'DESIGN' | 'CONTENT' | 'SOCIAL_MEDIA' | 'VIDEO' | 'ANALYTICS' | 'OTHER';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  labels: TaskLabel[];
  dueDate?: string;
  projectId: string;
  assigneeId?: string;
  assignee?: User;
  createdById: string;
  createdBy: User;
  attachments: Attachment[];
  comments: Comment[];
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
  taskId: string;
  uploadedById: string;
  createdAt: string;
}

export interface Comment {
  id: string;
  content: string;
  taskId: string;
  authorId: string;
  author: User;
  createdAt: string;
  updatedAt: string;
}

// Activity Log Types
export type ActivityType =
  | 'TASK_CREATED'
  | 'TASK_UPDATED'
  | 'TASK_DELETED'
  | 'TASK_MOVED'
  | 'TASK_ASSIGNED'
  | 'COMMENT_ADDED'
  | 'FILE_UPLOADED'
  | 'PROJECT_CREATED'
  | 'PROJECT_UPDATED'
  | 'MEMBER_ADDED'
  | 'MEMBER_REMOVED';

export interface ActivityLog {
  id: string;
  type: ActivityType;
  description: string;
  metadata?: Record<string, unknown>;
  userId: string;
  user: User;
  projectId?: string;
  taskId?: string;
  createdAt: string;
}

// Chat & Messaging Types
export type ChannelType = 'PROJECT' | 'CLIENT' | 'GENERAL' | 'DIRECT';

export interface Channel {
  id: string;
  name: string;
  type: ChannelType;
  description?: string;
  projectId?: string;
  members: User[];
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  content: string;
  channelId: string;
  authorId: string;
  author: User;
  attachments: MessageAttachment[];
  mentions: string[];
  createdAt: string;
  updatedAt: string;
}

export interface MessageAttachment {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
}

// Calendar Types
export type EventType = 'DEADLINE' | 'MEETING' | 'MILESTONE' | 'REMINDER' | 'POST_SCHEDULE';

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  type: EventType;
  startDate: string;
  endDate?: string;
  allDay: boolean;
  projectId?: string;
  taskId?: string;
  createdById: string;
  attendees: User[];
  createdAt: string;
  updatedAt: string;
}

// Notification Types
export type NotificationType =
  | 'TASK_ASSIGNED'
  | 'TASK_DUE_SOON'
  | 'TASK_OVERDUE'
  | 'MENTION'
  | 'COMMENT'
  | 'PROJECT_UPDATE'
  | 'MILESTONE_REACHED';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  userId: string;
  linkUrl?: string;
  createdAt: string;
}

// Report Types
export interface TaskStats {
  total: number;
  completed: number;
  inProgress: number;
  overdue: number;
  completionRate: number;
}

export interface ProjectStats {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalTasks: number;
  tasksByStatus: Record<TaskStatus, number>;
}

export interface CampaignReport {
  projectId: string;
  projectName: string;
  startDate: string;
  endDate?: string;
  taskStats: TaskStats;
  teamMembers: number;
  activitiesCount: number;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Form Types
export interface CreateProjectInput {
  name: string;
  description?: string;
  clientName: string;
  budget?: number;
  startDate?: string;
  endDate?: string;
  memberIds?: string[];
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  priority: TaskPriority;
  labels?: TaskLabel[];
  dueDate?: string;
  projectId: string;
  assigneeId?: string;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  labels?: TaskLabel[];
  dueDate?: string;
  assigneeId?: string;
  order?: number;
}

export interface CreateChannelInput {
  name: string;
  type: ChannelType;
  description?: string;
  projectId?: string;
  memberIds: string[];
}

export interface CreateEventInput {
  title: string;
  description?: string;
  type: EventType;
  startDate: string;
  endDate?: string;
  allDay?: boolean;
  projectId?: string;
  taskId?: string;
  attendeeIds?: string[];
}
