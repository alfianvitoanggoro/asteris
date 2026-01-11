import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'
import { cookies } from 'next/headers'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

export default async function ProfilePage() {
  const cookieStore = await cookies()
  const accessToken = cookieStore.get('accessToken')?.value
  const payload = accessToken ? await verifyToken(accessToken) : null
  
  if (!payload) return null

  const user = await prisma.user.findUnique({
      where: { id: payload.userId as string }
  })

  if (!user) return <div>User not found</div>

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Profile</h1>
      <Card>
          <CardHeader>
              <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
               <div className="flex items-center gap-4">
                   <Avatar className="h-20 w-20">
                       <AvatarImage src="/avatars/01.png" />
                       <AvatarFallback className="text-2xl">{user.name?.[0] || 'U'}</AvatarFallback>
                   </Avatar>
                   <div>
                       <h2 className="text-xl font-semibold">{user.name}</h2>
                       <p className="text-muted-foreground">{user.role}</p>
                   </div>
               </div>
               <div className="grid gap-2">
                   <Label>Email</Label>
                   <Input value={user.email} readOnly className="bg-muted" />
               </div>
               <div className="grid gap-2">
                   <Label>Member Since</Label>
                   <Input value={user.createdAt.toLocaleDateString()} readOnly className="bg-muted" />
               </div>
          </CardContent>
      </Card>
    </div>
  )
}
