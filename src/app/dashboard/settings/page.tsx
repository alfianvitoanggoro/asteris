import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch' // Need to create Switch if I want it, or just checkbox for now

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Settings</h1>
      <Card>
          <CardHeader>
              <CardTitle>App Preferences</CardTitle>
              <CardDescription>Manage your application settings and appearance.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                      <Label className="text-base">Dark Mode</Label>
                      <p className="text-sm text-muted-foreground">Enabled by default in this demo.</p>
                  </div>
                  <Switch checked={true} />
                  <div className="text-sm text-muted-foreground font-mono">ON</div>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                      <Label className="text-base">Notifications</Label>
                      <p className="text-sm text-muted-foreground">Receive alerts about your password expiry.</p>
                  </div>
                   <div className="text-sm text-muted-foreground font-mono">OFF</div>
              </div>
          </CardContent>
      </Card>
    </div>
  )
}
