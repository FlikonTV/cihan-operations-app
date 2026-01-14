import { Router } from 'express'
import { authenticate } from '../middleware/auth'
import { PrismaClient } from '@prisma/client'

const router = Router()
const prisma = new PrismaClient()

router.use(authenticate)

router.get('/dashboard', async (req, res, next) => {
  try {
    const [
      totalProjects,
      activeProjects,
      completedProjects,
      totalTasks,
      tasksByStatus,
    ] = await Promise.all([
      prisma.project.count(),
      prisma.project.count({ where: { status: 'ACTIVE' } }),
      prisma.project.count({ where: { status: 'COMPLETED' } }),
      prisma.task.count(),
      prisma.task.groupBy({
        by: ['status'],
        _count: { status: true },
      }),
    ])

    const tasksByStatusMap: Record<string, number> = {
      TODO: 0,
      IN_PROGRESS: 0,
      REVIEW: 0,
      COMPLETED: 0,
    }

    tasksByStatus.forEach((item) => {
      tasksByStatusMap[item.status] = item._count.status
    })

    res.json({
      totalProjects,
      activeProjects,
      completedProjects,
      totalTasks,
      tasksByStatus: tasksByStatusMap,
    })
  } catch (error) {
    next(error)
  }
})

router.get('/campaigns', async (req, res, next) => {
  try {
    const { startDate, endDate, projectId } = req.query

    const where: any = {}
    if (projectId) where.id = projectId
    if (startDate) where.createdAt = { gte: new Date(startDate as string) }
    if (endDate) {
      where.createdAt = { ...where.createdAt, lte: new Date(endDate as string) }
    }

    const projects = await prisma.project.findMany({
      where,
      include: {
        tasks: true,
        members: true,
        activities: true,
      },
    })

    const reports = projects.map((project) => {
      const completedTasks = project.tasks.filter((t) => t.status === 'COMPLETED').length
      const totalTasks = project.tasks.length
      const overdueTasks = project.tasks.filter(
        (t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'COMPLETED'
      ).length
      const inProgressTasks = project.tasks.filter((t) => t.status === 'IN_PROGRESS').length

      return {
        projectId: project.id,
        projectName: project.name,
        startDate: project.startDate?.toISOString() || project.createdAt.toISOString(),
        endDate: project.endDate?.toISOString(),
        taskStats: {
          total: totalTasks,
          completed: completedTasks,
          inProgress: inProgressTasks,
          overdue: overdueTasks,
          completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
        },
        teamMembers: project.members.length,
        activitiesCount: project.activities.length,
      }
    })

    res.json(reports)
  } catch (error) {
    next(error)
  }
})

router.get('/team-performance', async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query

    const where: any = {}
    if (startDate) where.createdAt = { gte: new Date(startDate as string) }
    if (endDate) {
      where.createdAt = { ...where.createdAt, lte: new Date(endDate as string) }
    }

    const users = await prisma.user.findMany({
      include: {
        assignedTasks: {
          where,
        },
      },
    })

    const performance = users.map((user) => {
      const tasksAssigned = user.assignedTasks.length
      const tasksCompleted = user.assignedTasks.filter((t) => t.status === 'COMPLETED').length

      return {
        userId: user.id,
        userName: user.name,
        tasksAssigned,
        tasksCompleted,
        completionRate: tasksAssigned > 0 ? Math.round((tasksCompleted / tasksAssigned) * 100) : 0,
      }
    })

    res.json(performance.filter((p) => p.tasksAssigned > 0))
  } catch (error) {
    next(error)
  }
})

router.get('/export/:type', async (req, res, next) => {
  try {
    const { type } = req.params
    const { startDate, endDate } = req.query

    // For simplicity, just return a basic CSV/text response
    // In production, use a library like pdfkit or json2csv
    if (type === 'csv') {
      const projects = await prisma.project.findMany({
        include: { tasks: true },
      })

      let csv = 'Project,Client,Status,Tasks,Completed\n'
      projects.forEach((p) => {
        const completed = p.tasks.filter((t) => t.status === 'COMPLETED').length
        csv += `"${p.name}","${p.clientName}","${p.status}",${p.tasks.length},${completed}\n`
      })

      res.setHeader('Content-Type', 'text/csv')
      res.setHeader('Content-Disposition', 'attachment; filename=report.csv')
      res.send(csv)
    } else {
      // Simple text-based PDF placeholder
      res.setHeader('Content-Type', 'application/pdf')
      res.setHeader('Content-Disposition', 'attachment; filename=report.pdf')
      res.send('PDF generation requires additional libraries')
    }
  } catch (error) {
    next(error)
  }
})

export default router
