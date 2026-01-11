'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { changePassword } from '@/app/actions/user'
import { useState } from 'react'

export default function ChangePasswordPage() {
  const [message, setMessage] = useState('')

  async function handleSubmit(formData: FormData) {
      if (formData.get('newPassword') !== formData.get('confirmPassword')) {
          setMessage('Passwords do not match')
          return
      }

      const res = await changePassword(null, formData)
      if (res?.success) {
          setMessage('Password updated successfully')
          // Reset form or redirect
      } else {
          setMessage(res?.message || 'Error updating password')
      }
  }

  return (
    <div className="space-y-6 max-w-lg">
      <h1 className="text-3xl font-bold">Change Password</h1>
      <Card>
        <CardHeader>
            <CardTitle>Update Password</CardTitle>
            <CardDescription>Ensure your account is using a long, random password to stay secure.</CardDescription>
        </CardHeader>
        <CardContent>
            <form action={handleSubmit} className="space-y-4">
                {message && <div className="text-sm font-medium text-blue-600">{message}</div>}
                <div className="space-y-2">
                    <Label htmlFor="currentPassword">Current Password</Label>
                    <Input id="currentPassword" name="currentPassword" type="password" required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="newPassword">New Password</Label>
                    <Input id="newPassword" name="newPassword" type="password" required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm New Password</Label>
                    <Input id="confirmPassword" name="confirmPassword" type="password" required />
                </div>
                <Button type="submit">Update Password</Button>
            </form>
        </CardContent>
      </Card>
    </div>
  )
}
