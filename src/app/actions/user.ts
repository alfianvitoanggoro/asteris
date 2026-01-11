'use server'

import { prisma } from '@/lib/prisma'
import { verifyToken, hashPassword, comparePassword } from '@/lib/auth'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const passwordSchema = z.object({
  currentPassword: z.string(),
  newPassword: z.string().min(6),
})

async function getUser() {
    const cookieStore = await cookies()
    const token = cookieStore.get('accessToken')?.value
    if (!token) return null
    const payload = await verifyToken(token)
    return payload
}

export async function changePassword(prevState: any, formData: FormData) {
  const user = await getUser()
  if (!user) return { message: 'Unauthorized' }

  const validatedFields = passwordSchema.safeParse({
    currentPassword: formData.get('currentPassword'),
    newPassword: formData.get('newPassword'),
  })

  if (!validatedFields.success) {
    return { message: 'Invalid inputs' }
  }

  const { currentPassword, newPassword } = validatedFields.data

  const dbUser = await prisma.user.findUnique({ where: { id: user.userId as string } })
  if (!dbUser || !(await comparePassword(currentPassword, dbUser.password))) {
     return { message: 'Incorrect current password' }
  }

  const hashedPassword = await hashPassword(newPassword)
  await prisma.user.update({
      where: { id: user.userId as string },
      data: { password: hashedPassword }
  })

  return { success: true, message: 'Password updated successfully' }
}
