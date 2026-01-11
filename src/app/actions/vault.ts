'use server'

import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const schema = z.object({
  title: z.string().min(1),
  username: z.string().optional(),
  password: z.string().min(1),
  url: z.string().optional(),
  notes: z.string().optional(),
})

const updateSchema = schema.partial().extend({
  id: z.string(),
})

async function getUser() {
    const cookieStore = await cookies()
    const token = cookieStore.get('accessToken')?.value
    if (!token) return null
    const payload = await verifyToken(token)
    return payload
}

export async function createVaultItem(formData: { 
  title: string
  username?: string
  password: string
  url?: string
  notes?: string 
}): Promise<{ success: boolean; message: string; data?: any }> {
  const user = await getUser()
  if (!user) return { success: false, message: 'Unauthorized' }

  const validatedFields = schema.safeParse(formData)

  if (!validatedFields.success) {
    return { success: false, message: 'Invalid fields' }
  }

  try {
    const item = await prisma.safeBoxItem.create({
      data: {
        ...validatedFields.data,
        userId: user.userId as string,
      },
    })
    revalidatePath('/dashboard/vault')
    return { success: true, message: 'Item created', data: item }
  } catch (e) {
    return { success: false, message: 'Database Error' }
  }
}

export async function updateVaultItem(formData: { 
  id: string
  title?: string
  username?: string
  password?: string
  url?: string
  notes?: string 
}): Promise<{ success: boolean; message: string; data?: any }> {
  const user = await getUser()
  if (!user) return { success: false, message: 'Unauthorized' }

  const validatedFields = updateSchema.safeParse(formData)

  if (!validatedFields.success) {
    return { success: false, message: 'Invalid fields' }
  }

  const { id, ...data } = validatedFields.data

  try {
    const item = await prisma.safeBoxItem.update({
      where: { id, userId: user.userId as string },
      data,
    })
    revalidatePath('/dashboard/vault')
    return { success: true, message: 'Item updated', data: item }
  } catch (e) {
    return { success: false, message: 'Database Error' }
  }
}

export async function deleteVaultItem(id: string): Promise<{ success: boolean; message?: string }> {
    const user = await getUser()
    if (!user) return { success: false, message: 'Unauthorized' }

    try {
        await prisma.safeBoxItem.delete({
            where: { id, userId: user.userId as string }
        })
        revalidatePath('/dashboard/vault')
        return { success: true }
    } catch(e) {
        return { success: false, message: 'Error deleting item' }
    }
}

export async function getVaultItems() {
  const user = await getUser()
  if (!user) return []

  try {
    const items = await prisma.safeBoxItem.findMany({
      where: { userId: user.userId as string },
      orderBy: { createdAt: 'desc' },
    })
    return items
  } catch (e) {
    return []
  }
}
