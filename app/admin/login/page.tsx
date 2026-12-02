import { Alert, AlertDescription } from '@/components/ui/alert'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { isAdminConfigured } from '@/features/admin/admin-session'
import { LoginForm } from '@/features/admin/components/login-form'
import { copy } from '@/lib/copy/es-ar'

export default function AdminLoginPage() {
  return (
    <main className="mx-auto grid max-w-sm gap-6 px-6 py-16">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">{copy.admin.loginTitle}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          {isAdminConfigured() ? (
            <LoginForm />
          ) : (
            <Alert variant="destructive">
              <AlertDescription>
                {copy.admin.notConfigured}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </main>
  )
}
