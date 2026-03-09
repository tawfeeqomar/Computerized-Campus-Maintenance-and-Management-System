import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // Hash password once (same for all users)
  const passwordHash = await bcrypt.hash('password123', 10)

  // Define all users to create
  const usersToCreate = [
    {
      email: 'student@college.edu',
      name: 'Test Student',
      role: 'student' as const,
      department: 'Computer Science'
    },
    {
      email: 'hod@college.edu',
      name: 'Head of Department',
      role: 'hod' as const,
      department: 'Computer Science'
    },
    {
      email: 'department@college.edu',
      name: 'Department Staff',
      role: 'department' as const,
      department: 'Computer Science'
    }
  ]

  // Create each user if they don't exist
  for (const userData of usersToCreate) {
    const existingUser = await prisma.user.findUnique({
      where: { email: userData.email }
    })

    if (existingUser) {
      console.log(`⏭️  User ${userData.email} already exists, skipping`)
      continue
    }

    const user = await prisma.user.create({
      data: {
        ...userData,
        passwordHash
      }
    })

    console.log(`✅ Created user: ${user.email} (${user.role})`)
  }

  console.log('\n📧 Login credentials (all use password: password123):')
  console.log('   Student: student@college.edu')
  console.log('   HOD: hod@college.edu')
  console.log('   Department: department@college.edu')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
