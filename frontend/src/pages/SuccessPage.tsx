import { Card, CardContent } from '@/components/ui/card'
import {
  capturePayPalOrder,
  PAYPAL_COIN_PLANS,
  getBalance,
} from '@/api/payments'
import useShopStore from '@/stores/shopStore'
import { useEffect, useRef, useState } from 'react'
import { animate } from '@/lib/motion'
import { CheckCircle2, Coins, Sparkles } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export default function SuccessPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const captured = searchParams.get('captured') === '1'
  const planParam = searchParams.get('plan')
  const coinsAddedParam = searchParams.get('coinsAdded')
  const purchaseAllParam = searchParams.get('purchaseAll')
  const itemsGrantedParam = searchParams.get('itemsGranted')
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(
    captured ? 'loading' : 'loading'
  )
  const [result, setResult] = useState<{
    status: string
    plan: string
    coinsAdded: number
    itemsGranted?: number
    purchaseAll?: boolean
  } | null>(null)
  const [message, setMessage] = useState<string>('')
  const setBalance = useShopStore((s) => s.setBalance)

  useEffect(() => {
    // In-page capture (PayPal SDK): we already captured, just refetch balance and show success
    if (captured && planParam && coinsAddedParam !== null && coinsAddedParam !== '') {
      const plan = decodeURIComponent(planParam)
      const coinsAdded = parseInt(coinsAddedParam, 10)
      const purchaseAll = purchaseAllParam === '1'
      const ig = itemsGrantedParam != null ? parseInt(itemsGrantedParam, 10) : NaN
      const itemsGranted = !Number.isNaN(ig) ? ig : undefined
      if (!Number.isNaN(coinsAdded)) {
        setResult({
          status: 'COMPLETED',
          plan,
          coinsAdded,
          purchaseAll: purchaseAll || undefined,
          itemsGranted,
        })
        getBalance()
          .then(({ balance }) => {
            setBalance(balance)
            setStatus('success')
          })
          .catch(() => setStatus('success'))
      } else {
        setStatus('success')
        setResult({ status: 'COMPLETED', plan, coinsAdded: 0 })
      }
      return
    }

    if (!token) {
      setStatus('error')
      setMessage('Missing order ID')
      return
    }

    let cancelled = false
    capturePayPalOrder(token)
      .then(async (data) => {
        if (cancelled) return
        setResult(data)
        const { balance } = await getBalance()
        setBalance(balance)
        setStatus('success')
      })
      .catch((err) => {
        if (cancelled) return
        setStatus('error')
        setMessage((err as Error)?.message || 'Capture failed')
      })

    return () => {
      cancelled = true
    }
  }, [
    token,
    captured,
    planParam,
    coinsAddedParam,
    purchaseAllParam,
    itemsGrantedParam,
    setBalance,
  ])

  const planInfo = result?.plan ? PAYPAL_COIN_PLANS[result.plan] : null
  const isPurchaseAllBundle = result?.purchaseAll === true || result?.plan === 'purchase_all'

  return (
    <div className="min-h-screen relative">
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full mix-blend-multiply filter blur-xl opacity-20" />
        <div className="absolute top-40 right-10 w-72 h-72 bg-primary/30 rounded-full mix-blend-multiply filter blur-xl opacity-20" />
      </div>

      <div className="relative w-full max-w-lg mx-auto px-4 py-8">
        <SuccessCardWrapper>
          <Card className="bg-card backdrop-blur-sm shadow-2xl">
            <CardContent className="p-6 md:p-8">
              {status === 'loading' && (
                <div className="flex flex-col items-center py-12 gap-4">
                  <SpinnerIcon />
                  <p className="text-muted-foreground text-sm">
                    Confirming your payment...
                  </p>
                </div>
              )}

              {status === 'error' && (
                <div className="flex flex-col items-center py-8 gap-4 text-center">
                  <p className="text-destructive font-medium">
                    {message || 'Something went wrong'}
                  </p>
                  <Button asChild variant="outline">
                    <Link to="/store">Back to Store</Link>
                  </Button>
                </div>
              )}

              {status === 'success' && result && (
                <>
                  <div className="flex justify-center mb-4">
                    <div className="relative">
                      <div className="relative bg-primary rounded-full p-3 shadow-lg">
                        <CheckCircle2
                          className="w-12 h-12 md:w-14 md:h-14 text-primary-foreground"
                          strokeWidth={2.5}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="text-center mb-6">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary rounded-full text-xs font-medium mb-3">
                      <Sparkles className="w-3 h-3" />
                      Payment Successful
                    </div>
                    <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                      Thank you!
                    </h1>
                    <p className="text-muted-foreground text-sm">
                      Your transaction has been completed successfully.
                    </p>
                  </div>

                  <div className="bg-secondary rounded-lg p-4 mb-6 border">
                    {isPurchaseAllBundle ? (
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                          <Sparkles className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Store unlock
                          </p>
                          <p className="text-xl font-bold text-foreground">
                            Every dice, board & deck
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {typeof result.itemsGranted === 'number' && result.itemsGranted > 0
                              ? `${result.itemsGranted} new unlocks added to your account.`
                              : 'Your catalog is fully unlocked.'}
                          </p>
                          {planInfo && (
                            <p className="text-sm text-muted-foreground mt-1">{planInfo.title}</p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                          <Coins className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Coins added to your balance
                          </p>
                          <p className="text-xl font-bold text-foreground">
                            +{result.coinsAdded.toLocaleString()} coins
                          </p>
                          {planInfo && (
                            <p className="text-sm text-muted-foreground">
                              {planInfo.title}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <Button asChild className="w-full">
                      <Link to="/store">Back to Store</Link>
                    </Button>
                    <Button asChild variant="outline" className="w-full">
                      <Link to="/">Home</Link>
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </SuccessCardWrapper>
      </div>
    </div>
  )
}

function SuccessCardWrapper({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (ref.current) animate(ref.current, { opacity: 1, transform: 'translateY(0)' }, { duration: 0.5 })
  }, [])
  return <div ref={ref} style={{ opacity: 0, transform: 'translateY(30px)', willChange: 'transform, opacity' }}>{children}</div>
}

function SpinnerIcon() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (ref.current) animate(ref.current, { transform: 'rotate(360deg)' }, { duration: 1, repeat: Infinity, ease: 'linear' })
  }, [])
  return <div ref={ref} className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full" style={{ willChange: 'transform' }} />
}
