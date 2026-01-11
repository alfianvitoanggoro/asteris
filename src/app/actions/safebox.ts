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

async function getUser() {
    const cookieStore = await cookies()
    const token = cookieStore.get('accessToken')?.value
    if (!token) return null
    const payload = await verifyToken(token)
    return payload
}

export async function createSafeBoxItem(prevState: any, formData: FormData) {
  const user = await getUser()
  if (!user) return { message: 'Unauthorized' }

  const validatedFields = schema.safeParse({
    title: formData.get('title'),
    username: formData.get('username'),
    password: formData.get('password'),
    url: formData.get('url'),
    notes: formData.get('notes'),
  })

  if (!validatedFields.success) {
    return { message: 'Invalid fields' }
  }

  try {
    await prisma.safeBoxItem.create({
      data: {
        ...validatedFields.data,
        userId: user.userId as string,
      },
    })
    revalidatePath('/dashboard/safebox')
    return { success: true, message: 'Item created' }
  } catch (e) {
    return { message: 'Database Error' }
  }
}

export async function deleteSafeBoxItem(id: string) {
    const user = await getUser()
    if (!user) return { message: 'Unauthorized' }

    try {
        await prisma.safeBoxItem.delete({
            where: { id, userId: user.userId as string }
        })
        revalidatePath('/dashboard/safebox')
        return { success: true }
    } catch(e) {
        return { message: 'Error deleting item' }
    }
}
