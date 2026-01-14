import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import {
  UserIcon,
  BellIcon,
  ShieldCheckIcon,
  UsersIcon,
  PlusIcon,
} from '@heroicons/react/24/outline'
import { useAuthStore } from '../stores/authStore'
import { authService } from '../services/auth'
import { userService } from '../services/users'
import { notificationService } from '../services/notifications'
import type { User, UserRole } from '@shared/types'
import clsx from 'clsx'

type SettingsTab = 'profile' | 'notifications' | 'security' | 'team'

export default function Settings() {
  const queryClient = useQueryClient()
  const { user, updateUser } = useAuthStore()
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile')

  const tabs = [
    { id: 'profile' as const, name: 'Profile', icon: UserIcon },
    { id: 'notifications' as const, name: 'Notifications', icon: BellIcon },
    { id: 'security' as const, name: 'Security', icon: ShieldCheckIcon },
    { id: 'team' as const, name: 'Team', icon: UsersIcon, adminOnly: true },
  ]

  const visibleTabs = tabs.filter(
    (tab) => !tab.adminOnly || user?.role === 'ADMIN'
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1">Manage your account and preferences</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar */}
        <div className="md:w-64 card p-2">
          <nav className="space-y-1">
            {visibleTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={clsx(
                  'w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                  activeTab === tab.id
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-100'
                )}
              >
                <tab.icon className="w-5 h-5" />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 card p-6">
          {activeTab === 'profile' && <ProfileSettings />}
          {activeTab === 'notifications' && <NotificationSettings />}
          {activeTab === 'security' && <SecuritySettings />}
          {activeTab === 'team' && user?.role === 'ADMIN' && <TeamSettings />}
        </div>
      </div>
    </div>
  )
}

function ProfileSettings() {
  const { user, updateUser } = useAuthStore()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
    },
  })

  const mutation = useMutation({
    mutationFn: authService.updateProfile,
    onSuccess: (data) => {
      updateUser(data)
      toast.success('Profile updated')
    },
    onError: () => {
      toast.error('Failed to update profile')
    },
  })

  const onSubmit = (data: { name: string; email: string }) => {
    mutation.mutate(data)
  }

  return (
    <div>
      <h2 className="text-lg font-semibold mb-6">Profile Settings</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-md">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center">
            <span className="text-2xl font-medium text-primary-700">
              {user?.name?.charAt(0)}
            </span>
          </div>
          <div>
            <p className="font-medium">{user?.name}</p>
            <p className="text-sm text-gray-500">{user?.role}</p>
          </div>
        </div>

        <div>
          <label className="label">Full Name</label>
          <input
            type="text"
            className="input"
            {...register('name', { required: 'Name is required' })}
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label className="label">Email</label>
          <input
            type="email"
            className="input"
            {...register('email', { required: 'Email is required' })}
          />
          {errors.email && (
            <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={mutation.isPending}
          className="btn-primary"
        >
          {mutation.isPending ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  )
}

function NotificationSettings() {
  const { data: settings } = useQuery({
    queryKey: ['notification-settings'],
    queryFn: notificationService.getSettings,
  })

  const mutation = useMutation({
    mutationFn: notificationService.updateSettings,
    onSuccess: () => {
      toast.success('Notification settings updated')
    },
  })

  const handleToggle = (key: string, value: boolean) => {
    mutation.mutate({ [key]: value })
  }

  const notificationOptions = [
    { key: 'taskAssigned', label: 'Task assigned to me', description: 'Get notified when a task is assigned to you' },
    { key: 'taskDueSoon', label: 'Task due soon', description: 'Get reminders before task deadlines' },
    { key: 'mentions', label: 'Mentions', description: 'Get notified when someone mentions you' },
    { key: 'projectUpdates', label: 'Project updates', description: 'Get notified about project changes' },
    { key: 'emailNotifications', label: 'Email notifications', description: 'Receive notifications via email' },
  ]

  return (
    <div>
      <h2 className="text-lg font-semibold mb-6">Notification Preferences</h2>
      <div className="space-y-4">
        {notificationOptions.map((option) => (
          <div
            key={option.key}
            className="flex items-center justify-between p-4 rounded-lg bg-gray-50"
          >
            <div>
              <p className="font-medium">{option.label}</p>
              <p className="text-sm text-gray-500">{option.description}</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings?.[option.key as keyof typeof settings] ?? true}
                onChange={(e) => handleToggle(option.key, e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600" />
            </label>
          </div>
        ))}
      </div>
    </div>
  )
}

function SecuritySettings() {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  })

  const newPassword = watch('newPassword')

  const mutation = useMutation({
    mutationFn: authService.changePassword,
    onSuccess: () => {
      toast.success('Password changed successfully')
      reset()
    },
    onError: () => {
      toast.error('Failed to change password')
    },
  })

  const onSubmit = (data: { currentPassword: string; newPassword: string }) => {
    mutation.mutate(data)
  }

  return (
    <div>
      <h2 className="text-lg font-semibold mb-6">Security Settings</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-md">
        <div>
          <label className="label">Current Password</label>
          <input
            type="password"
            className="input"
            {...register('currentPassword', { required: 'Current password is required' })}
          />
          {errors.currentPassword && (
            <p className="mt-1 text-sm text-red-500">{errors.currentPassword.message}</p>
          )}
        </div>

        <div>
          <label className="label">New Password</label>
          <input
            type="password"
            className="input"
            {...register('newPassword', {
              required: 'New password is required',
              minLength: { value: 6, message: 'Password must be at least 6 characters' },
            })}
          />
          {errors.newPassword && (
            <p className="mt-1 text-sm text-red-500">{errors.newPassword.message}</p>
          )}
        </div>

        <div>
          <label className="label">Confirm New Password</label>
          <input
            type="password"
            className="input"
            {...register('confirmPassword', {
              required: 'Please confirm your password',
              validate: (value) => value === newPassword || 'Passwords do not match',
            })}
          />
          {errors.confirmPassword && (
            <p className="mt-1 text-sm text-red-500">{errors.confirmPassword.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={mutation.isPending}
          className="btn-primary"
        >
          {mutation.isPending ? 'Changing...' : 'Change Password'}
        </button>
      </form>
    </div>
  )
}

function TeamSettings() {
  const queryClient = useQueryClient()
  const [showInvite, setShowInvite] = useState(false)

  const { data: usersData } = useQuery({
    queryKey: ['users'],
    queryFn: () => userService.getAll(),
  })

  const updateRoleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: UserRole }) =>
      userService.updateRole(id, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.success('Role updated')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: userService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.success('User removed')
    },
  })

  const {
    register,
    handleSubmit,
    reset,
  } = useForm({
    defaultValues: {
      email: '',
      role: 'MEMBER' as UserRole,
    },
  })

  const inviteMutation = useMutation({
    mutationFn: userService.invite,
    onSuccess: () => {
      toast.success('Invitation sent')
      reset()
      setShowInvite(false)
    },
  })

  const onInvite = (data: { email: string; role: UserRole }) => {
    inviteMutation.mutate(data)
  }

  const getRoleBadgeColor = (role: UserRole) => {
    const colors = {
      ADMIN: 'bg-purple-100 text-purple-800',
      MANAGER: 'bg-blue-100 text-blue-800',
      MEMBER: 'bg-gray-100 text-gray-800',
    }
    return colors[role]
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold">Team Management</h2>
        <button
          onClick={() => setShowInvite(!showInvite)}
          className="btn-primary text-sm"
        >
          <PlusIcon className="w-4 h-4 mr-1" />
          Invite Member
        </button>
      </div>

      {showInvite && (
        <form onSubmit={handleSubmit(onInvite)} className="mb-6 p-4 rounded-lg bg-gray-50">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <input
                type="email"
                placeholder="Email address"
                className="input"
                {...register('email', { required: true })}
              />
            </div>
            <div className="flex gap-2">
              <select className="input" {...register('role')}>
                <option value="MEMBER">Member</option>
                <option value="MANAGER">Manager</option>
                <option value="ADMIN">Admin</option>
              </select>
              <button type="submit" disabled={inviteMutation.isPending} className="btn-primary">
                Send
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {usersData?.data?.map((member: User) => (
          <div
            key={member.id}
            className="flex items-center justify-between p-4 rounded-lg bg-gray-50"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                <span className="text-sm font-medium text-primary-700">
                  {member.name.charAt(0)}
                </span>
              </div>
              <div>
                <p className="font-medium">{member.name}</p>
                <p className="text-sm text-gray-500">{member.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={member.role}
                onChange={(e) =>
                  updateRoleMutation.mutate({
                    id: member.id,
                    role: e.target.value as UserRole,
                  })
                }
                className={clsx(
                  'text-sm font-medium rounded-full px-3 py-1 border-0',
                  getRoleBadgeColor(member.role)
                )}
              >
                <option value="MEMBER">Member</option>
                <option value="MANAGER">Manager</option>
                <option value="ADMIN">Admin</option>
              </select>
              <button
                onClick={() => deleteMutation.mutate(member.id)}
                className="text-sm text-red-600 hover:text-red-800"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
