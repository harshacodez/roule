import BackBtn from '@/components/BackBtn'
import { XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export default function CancelPage() {
  return (
    <div className="min-h-svh p-4 flex flex-col">
      <header className="w-full max-w-md mx-auto mb-6">
        <BackBtn to="/store" />
      </header>
      <div className="max-w-md w-full mx-auto flex-1 flex flex-col items-center justify-center">
        <Card className="w-full">
          <CardContent className="p-8 flex flex-col items-center gap-4 text-center">
            <div className="rounded-full bg-destructive/10 p-4">
              <XCircle className="h-12 w-12 text-destructive" />
            </div>
            <h1 className="text-xl font-bold">Payment cancelled</h1>
            <p className="text-muted-foreground text-sm">
              You cancelled the payment. No charges were made.
            </p>
            <Button asChild className="w-full mt-2">
              <Link to="/store">Back to Store</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
