import BackBtn from '@/components/BackBtn'
import {
  PAYPAL_COIN_PLANS,
  PAYPAL_PURCHASE_ALL_PLAN_ID,
  getPayPalOrderId,
  capturePayPalOrder,
  getPaymentErrorMessage,
  getBalance,
  getPurchaseAllEligibility,
} from '@/api/payments'
import { PAYPAL_CLIENT_ID } from '@/constants'
import useShopStore from '@/stores/shopStore'
import history from '@/history'
import { navigateToStore } from '@/lib/storeNavigation'
import { useAuthContext } from '@/firebase/AuthProvider'
import { Coins, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js'
import { BugReportDialog } from '@/components/BugReportDialog'

const checkoutBugTriggerClassName =
  'w-full justify-center rounded-xl border border-border/70 bg-muted/40 py-5 text-sm font-semibold normal-case not-italic shadow-none hover:bg-muted/55 hover:translate-y-0'

export default function Checkout() {
  const [searchParams] = useSearchParams()
  const planId = searchParams.get('planId')
  const setBalance = useShopStore((s) => s.setBalance)
  const { user: firebaseUser } = useAuthContext()
  const isPurchaseAll = planId === PAYPAL_PURCHASE_ALL_PLAN_ID
  const [error, setError] = useState<string | null>(null)

  const plan = planId ? PAYPAL_COIN_PLANS[planId] : null

  useEffect(() => {
    if (!planId || !plan) {
      navigateToStore()
    }
  }, [planId, plan])

  const checkoutReturnPath = useMemo(
    () => (planId ? `/checkout?planId=${encodeURIComponent(planId)}` : '/checkout'),
    [planId],
  )

  useEffect(() => {
    if (!planId || !plan) return
    if (firebaseUser?.isAnonymous) {
      toast.error(
        'Sign in with Google or email to purchase. Guest accounts cannot use checkout.',
        { duration: 5000 },
      )
      history.replace(`/login?returnTo=${encodeURIComponent(checkoutReturnPath)}`)
    }
  }, [planId, plan, firebaseUser?.isAnonymous, firebaseUser?.uid, checkoutReturnPath])

  useEffect(() => {
    if (!isPurchaseAll || !planId || !plan) return
    if (firebaseUser?.isAnonymous) return
    let cancelled = false
    getPurchaseAllEligibility()
      .then((r) => {
        if (cancelled || r.eligible) return
        toast.message('Already unlocked', {
          description: 'You already own everything in this bundle.',
        })
        navigateToStore()
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [isPurchaseAll, planId, plan, firebaseUser?.isAnonymous])

  const createOrder = async (): Promise<string> => {
    setError(null)
    if (!planId) throw new Error('Missing plan')
    const orderId = await getPayPalOrderId(planId)
    return orderId
  }

  const onApprove = async (data: { orderID: string }) => {
    setError(null)
    try {
      const result = await capturePayPalOrder(data.orderID)
      const { balance } = await getBalance()
      setBalance(balance)
      const qs = new URLSearchParams({
        captured: '1',
        plan: result.plan,
        coinsAdded: String(result.coinsAdded),
      })
      if (result.purchaseAll) {
        qs.set('purchaseAll', '1')
        qs.set('itemsGranted', String(result.itemsGranted ?? 0))
      }
      history.push(`/success?${qs.toString()}`)
    } catch (err) {
      const msg = getPaymentErrorMessage(err)
      setError(msg)
      toast.error(msg, { duration: 4000 })
    }
  }

  const onError = (err: Record<string, unknown>) => {
    const msg = (err && typeof (err as unknown as Error).message === 'string')
      ? (err as unknown as Error).message
      : 'PayPal error'
    setError(msg)
    toast.error(msg, { duration: 4000 })
  }

  if (!planId || !plan) {
    return (
      <div className="min-h-svh flex items-center justify-center p-4">
        <p className="text-muted-foreground">Redirecting to store...</p>
      </div>
    )
  }

  if (!PAYPAL_CLIENT_ID) {
    return (
      <div className="flex min-h-svh flex-col p-4">
        <header className="mx-auto mb-4 w-full max-w-md">
          <BackBtn to="/store" />
        </header>
        <Card className="mx-auto w-full max-w-md overflow-hidden">
          <CardContent className="flex flex-col gap-5 p-6 text-center text-muted-foreground">
            <p className="text-sm leading-relaxed">
              PayPal is not configured. Set <code className="text-foreground">VITE_PAYPAL_CLIENT_ID</code> in
              .env (use a sandbox client ID for testing).
            </p>
            <BugReportDialog concise={false} triggerClassName={checkoutBugTriggerClassName} />
          </CardContent>
        </Card>
      </div>
    )
  }

  if (firebaseUser?.isAnonymous) {
    return (
      <div className="flex min-h-svh flex-col p-4">
        <div className="mx-auto flex w-full max-w-md flex-col gap-6">
          <header>
            <BackBtn to="/store" />
          </header>
          <Card className="border-2 border-amber-500/40 bg-amber-500/5">
            <CardContent className="flex flex-col gap-4 p-6 text-center">
              <div className="space-y-1">
                <p className="text-lg font-semibold text-foreground">Sign in to check out</p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Purchases are tied to a full account so coins and unlocks are never lost. Guest
                  sessions cannot use PayPal on this page.
                </p>
              </div>
              <Button
                className="w-full font-semibold"
                onClick={() =>
                  history.replace(`/login?returnTo=${encodeURIComponent(checkoutReturnPath)}`)
                }
              >
                Sign in to continue
              </Button>
              <p className="text-xs text-muted-foreground">
                After you sign in with Google or email, you will return to this checkout.
              </p>
              <BugReportDialog concise={false} triggerClassName={checkoutBugTriggerClassName} />
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-svh flex-col p-4">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6">
        <header>
          <BackBtn to="/store" />
        </header>

        <div className="flex justify-center">
          <span className="text-2xl font-bold">Checkout</span>
        </div>

        <Card className="overflow-hidden">
          <CardContent className="flex flex-col gap-6 p-6">
            {/* Product summary */}
            <div className="flex items-center gap-4 rounded-xl bg-muted/50 p-4">
              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-lg ${
                  isPurchaseAll ? 'bg-amber-500/15' : 'bg-primary/10'
                }`}
              >
                {isPurchaseAll ? (
                  <Sparkles className="h-8 w-8 text-amber-600 dark:text-amber-400" />
                ) : (
                  <Coins className="h-8 w-8 text-primary" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-foreground">{plan.title}</p>
                <p className="text-2xl font-bold text-primary">
                  ${plan.price.toFixed(2)}
                </p>
                {isPurchaseAll && (
                  <p className="text-xs text-muted-foreground mt-1 leading-snug">
                    All dice skins, Ludo boards, Tycoon themes & Crazy 8s decks in
                    the store.
                  </p>
                )}
              </div>
            </div>

            <p className="text-sm text-muted-foreground text-center">
              {isPurchaseAll
                ? 'Pay securely with PayPal. After confirmation, every catalog unlock will be added to your account.'
                : 'Pay securely with PayPal. Coins will be added to your balance after the order is confirmed.'}
            </p>

            {error && (
              <p className="text-sm text-destructive text-center bg-destructive/10 py-2 rounded-md">
                {error}
              </p>
            )}

            <PayPalScriptProvider
              options={{
                clientId: PAYPAL_CLIENT_ID,
                currency: 'USD',
                intent: 'capture',
              }}
            >
              <div className="min-w-[300px] max-w-[320px] mx-auto">
                <PayPalButtons
                  style={{ layout: 'vertical' }}
                  createOrder={createOrder}
                  onApprove={onApprove}
                  onError={onError}
                />
              </div>
            </PayPalScriptProvider>

            <div className="border-t border-border/50 pt-4">
              <p className="mb-3 text-center text-xs text-muted-foreground">
                Something wrong on this page?
              </p>
              <BugReportDialog concise={false} triggerClassName={checkoutBugTriggerClassName} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
