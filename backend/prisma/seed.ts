import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@cihan.com' },
    update: {},
    create: {
      email: 'admin@cihan.com',
      name: 'Admin User',
      password: adminPassword,
      role: 'ADMIN',
    },
  })

  // Create manager user
  const managerPassword = await bcrypt.hash('manager123', 12)
  const manager = await prisma.user.upsert({
    where: { email: 'manager@cihan.com' },
    update: {},
    create: {
      email: 'manager@cihan.com',
      name: 'Campaign Manager',
      password: managerPassword,
      role: 'MANAGER',
    },
  })

  // Create team member
  const memberPassword = await bcrypt.hash('member123', 12)
  const member = await prisma.user.upsert({
    where: { email: 'member@cihan.com' },
    update: {},
    create: {
      email: 'member@cihan.com',
      name: 'Team Member',
      password: memberPassword,
      role: 'MEMBER',
    },
  })

  // Create sample project
  const project = await prisma.project.upsert({
    where: { id: 'sample-project-1' },
    update: {},
    create: {
      id: 'sample-project-1',
      name: 'Social Media Campaign Q1',
      description: 'Q1 social media campaign for brand awareness',
      clientName: 'ABC Corp',
      status: 'ACTIVE',
      paymentStatus: 'MOBILIZATION',
      deliveryStatus: 'ONGOING',
      budget: 15000,
      createdById: admin.id,
      members: {
        create: [
          { userId: admin.id },
          { userId: manager.id },
          { userId: member.id },
        ],
      },
    },
  })

  // Create sample tasks
  const tasks = [
    { title: 'Design social media templates', status: 'COMPLETED', priority: 'HIGH', labels: ['DESIGN'] },
    { title: 'Write content for Instagram posts', status: 'IN_PROGRESS', priority: 'MEDIUM', labels: ['CONTENT', 'SOCIAL_MEDIA'] },
    { title: 'Create video content', status: 'TODO', priority: 'HIGH', labels: ['VIDEO'] },
    { title: 'Schedule posts for the week', status: 'TODO', priority: 'MEDIUM', labels: ['SOCIAL_MEDIA'] },
    { title: 'Review analytics report', status: 'TODO', priority: 'LOW', labels: ['ANALYTICS'] },
  ]

  for (let i = 0; i < tasks.length; i++) {
    await prisma.task.upsert({
      where: { id: `sample-task-${i + 1}` },
      update: {},
      create: {
        id: `sample-task-${i + 1}`,
        ...tasks[i],
        status: tasks[i].status as any,
        priority: tasks[i].priority as any,
        projectId: project.id,
        createdById: admin.id,
        assigneeId: member.id,
        order: i,
      },
    })
  }

  // Create general channel
  await prisma.channel.upsert({
    where: { id: 'general-channel' },
    update: {},
    create: {
      id: 'general-channel',
      name: 'General',
      type: 'GENERAL',
      description: 'General team discussions',
      createdById: admin.id,
      members: {
        create: [
          { userId: admin.id },
          { userId: manager.id },
          { userId: member.id },
        ],
      },
    },
  })

  // Create project channel
  await prisma.channel.upsert({
    where: { id: 'project-channel-1' },
    update: {},
    create: {
      id: 'project-channel-1',
      name: 'Social Media Campaign Q1',
      type: 'PROJECT',
      description: 'Discussion channel for the Q1 campaign',
      projectId: project.id,
      createdById: admin.id,
      members: {
        create: [
          { userId: admin.id },
          { userId: manager.id },
          { userId: member.id },
        ],
      },
    },
  })

  console.log('Database seeded successfully!')
  console.log('Demo accounts:')
  console.log('  Admin: admin@cihan.com / admin123')
  console.log('  Manager: manager@cihan.com / manager123')
  console.log('  Member: member@cihan.com / member123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
