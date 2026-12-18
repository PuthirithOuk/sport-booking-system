import 'dotenv/config'
import { PrismaClient } from '../src/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import * as bcrypt from 'bcryptjs'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma = new PrismaClient({ adapter })

const OPEN_HOUR = 8
const CLOSE_HOUR = 22
const PP_OFFSET_MS = 7 * 60 * 60 * 1000

function phnomPenhToUtc(dateStr: string, hour: number): Date {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d, hour, 0, 0, 0) - PP_OFFSET_MS)
}

async function main() {
  // 1. Users
  const staffHash = await bcrypt.hash(
    process.env.SEED_STAFF_PASSWORD ?? 'staffpassword123',
    10,
  )
  const customerHash = await bcrypt.hash(
    process.env.SEED_CUSTOMER_PASSWORD ?? 'customerpassword123',
    10,
  )

  const staff = await prisma.user.upsert({
    where: { email: process.env.SEED_STAFF_EMAIL ?? 'staff@example.com' },
    update: {},
    create: {
      name: 'Facility Staff',
      email: process.env.SEED_STAFF_EMAIL ?? 'staff@example.com',
      passwordHash: staffHash,
      role: 'STAFF',
    },
  })

  const customer = await prisma.user.upsert({
    where: { email: process.env.SEED_CUSTOMER_EMAIL ?? 'puthirith@example.com' },
    update: {},
    create: {
      name: 'Puthirith',
      email: process.env.SEED_CUSTOMER_EMAIL ?? 'puthirith@example.com',
      passwordHash: customerHash,
      role: 'CUSTOMER',
    },
  })

  // 2. Sports
  await prisma.sport.createMany({
    data: [
      { name: 'Badminton', description: 'Indoor courts' },
      { name: 'Basketball', description: 'Outdoor full court' },
      { name: 'Futsal', description: 'Indoor 5-a-side' },
    ],
    skipDuplicates: true,
  })
  const sports = await prisma.sport.findMany()
  const sportId = (name: string) => sports.find((s) => s.name === name)!.id

  // 3. Courts
  const courtsData = [
    { sportId: sportId('Badminton'), name: 'Badminton Court A', pricePerSlot: 10 },
    { sportId: sportId('Badminton'), name: 'Badminton Court B', pricePerSlot: 10 },
    { sportId: sportId('Badminton'), name: 'Badminton Court C', pricePerSlot: 12 },
    { sportId: sportId('Basketball'), name: 'Basketball Court 1', pricePerSlot: 15 },
    { sportId: sportId('Futsal'), name: 'Futsal Pitch 1', pricePerSlot: 20 },
  ]
  for (const c of courtsData) {
    const existing = await prisma.court.findFirst({ where: { name: c.name } })
    if (!existing) await prisma.court.create({ data: c })
  }
  const courts = await prisma.court.findMany({ orderBy: { id: 'asc' } })

  // 4. Slots: 3 days × 14 hours × every court (future dates)
  const days = ['2026-12-20', '2026-12-21', '2026-12-22']
  let slotsCreated = 0
  for (const court of courts) {
    for (const day of days) {
      for (let h = OPEN_HOUR; h < CLOSE_HOUR; h++) {
        const startAt = phnomPenhToUtc(day, h)
        const endAt = new Date(startAt.getTime() + 60 * 60 * 1000)
        const existing = await prisma.courtSlot.findUnique({
          where: { courtId_startAt: { courtId: court.id, startAt } },
        })
        if (!existing) {
          await prisma.courtSlot.create({
            data: { courtId: court.id, startAt, endAt, status: 'AVAILABLE' },
          })
          slotsCreated++
        }
      }
    }
  }

  // 5. One demo booking (date updated to match the December slots)
  const demoStart = phnomPenhToUtc('2026-12-20', 10)
  const demoSlot = await prisma.courtSlot.findUnique({
    where: { courtId_startAt: { courtId: courts[0].id, startAt: demoStart } },
  })
  if (demoSlot && demoSlot.status === 'AVAILABLE') {
    await prisma.$transaction([
      prisma.courtSlot.update({
        where: { id: demoSlot.id },
        data: { status: 'BOOKED' },
      }),
      prisma.booking.create({
        data: {
          userId: customer.id,
          courtSlotId: demoSlot.id,
          status: 'CONFIRMED',
        },
      }),
    ])
  }

  console.log(
    `Seed done: ${sports.length} sports, ${courts.length} courts, ${slotsCreated} slots, ` +
      `staff=${staff.email}, customer=${customer.email}`,
  )
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())