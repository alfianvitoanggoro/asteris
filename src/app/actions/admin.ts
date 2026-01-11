'use server'

import { prisma } from '@/lib/prisma'
import { verifyToken, hashPassword } from '@/lib/auth'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { Role } from '@prisma/client'
import { z } from 'zod'

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().optional(),
  role: z.enum(['ADMIN', 'USER']),
})

const updateUserSchema = z.object({
  id: z.string(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
  name: z.string().optional(),
  role: z.enum(['ADMIN', 'USER']).optional(),
})

async function getAdmin() {
    const cookieStore = await cookies()
    const token = cookieStore.get('accessToken')?.value
    if (!token) return null
    const payload = await verifyToken(token)
    if (!payload || payload.role !== 'ADMIN') return null
    return payload
}

export async function createUser(formData: {
  email: string
  password: string
  name?: string
  role: 'ADMIN' | 'USER'
}): Promise<{ success: boolean; message: string; data?: any }> {
  const admin = await getAdmin()
  if (!admin) return { success: false, message: 'Unauthorized' }

  const validatedFields = createUserSchema.safeParse(formData)

  if (!validatedFields.success) {
    return { success: false, message: 'Invalid fields' }
  }

  const { email, password, name, role } = validatedFields.data
  const hashedPassword = await hashPassword(password)

  try {
    const user = await prisma.user.create({
        data: {
            email,
            password: hashedPassword,
            name,
            role: role as Role,
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
          updatedAt: true,
        },
    })
    revalidatePath('/dashboard/users')
    return { success: true, message: 'User created', data: user }
  } catch(e) {
      return { success: false, message: 'User already exists or DB error' }
  }
}

export async function updateUser(formData: {
  id: string
  email?: string
  password?: string
  name?: string
  role?: 'ADMIN' | 'USER'
}): Promise<{ success: boolean; message: string; data?: any }> {
  const admin = await getAdmin()
  if (!admin) return { success: false, message: 'Unauthorized' }

  const validatedFields = updateUserSchema.safeParse(formData)

  if (!validatedFields.success) {
    return { success: false, message: 'Invalid fields' }
  }

  const { id, password, ...data } = validatedFields.data

  try {
    const updateData: any = { ...data }
    if (password) {
      updateData.password = await hashPassword(password)
    }
    
    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    })
    revalidatePath('/dashboard/users')
    return { success: true, message: 'User updated', data: user }
  } catch(e) {
    return { success: false, message: 'Error updating user' }
  }
}

export async function deleteUser(userId: string): Promise<{ success: boolean; message?: string }> {
    const admin = await getAdmin()
    if (!admin) return { success: false, message: 'Unauthorized' }

    if (userId === admin.userId) return { success: false, message: 'Cannot delete yourself' }

    try {
        await prisma.user.delete({ where: { id: userId } })
        revalidatePath('/dashboard/users')
        return { success: true }
    } catch(e) {
        return { success: false, message: 'Error deleting user' }
    }
}

export async function getUsers() {
  const admin = await getAdmin()
  if (!admin) return []

  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    })
    return users
  } catch (e) {
    return []
  }
}
