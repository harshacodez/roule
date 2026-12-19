import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { POLAR_URL } from '@/constants'
import { apiGet } from '@/lib/api'
import { animate } from '@/lib/motion'
import { AlertTriangle, ArrowLeft, RefreshCcw, XCircle } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface ErrorParticle {
  id: number
  left: number
  delay: number
  duration: number
}

interface FailedOrderData {
  invoice_number?: string
  total_amount?: number
  currency?: string
  created_at?: string
  product?: {
    name: string
  }
}

export default function FailedPage() {
  const cardRef = useRef<HTMLDivElement>(null)
  const iconRef = useRef<HTMLDivElement>(null)
  const blob1Ref = useRef<HTMLDivElement>(null)
  const blob2Ref = useRef<HTMLDivElement>(null)
  const blob3Ref = useRef<HTMLDivElement>(null)
  const [particles, setParticles] = useState<ErrorParticle[]>([])
  const [orderData, setOrderData] = useState<FailedOrderData | null>(null)
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    if (cardRef.current) animate(cardRef.current, { opacity: 1, y: 0 }, { duration: 0.5, easing: 'easeOut' })
  }, [])
  useEffect(() => {
    if (iconRef.current) animate(iconRef.current, { scale: 1 }, { duration: 0.4, delay: 0.2 })
  }, [])
  useEffect(() => {
    if (blob1Ref.current) animate(blob1Ref.current, { x: [0, 30, 0], y: [0, -50, 0], scale: [1, 1.1, 1] }, { duration: 7, repeat: Infinity, easing: 'easeInOut' })
    if (blob2Ref.current) animate(blob2Ref.current, { x: [0, -20, 0], y: [0, 20, 0], scale: [1, 0.9, 1] }, { duration: 7, repeat: Infinity, easing: 'easeInOut', delay: 2 })
    if (blob3Ref.current) animate(blob3Ref.current, { x: [0, 30, 0], y: [0, -30, 0], scale: [1, 1.05, 1] }, { duration: 7, repeat: Infinity, easing: 'easeInOut', delay: 4 })
  }, [])

  const fetchFailedOrder = async () => {
    try {
      const token = new URLSearchParams(window.location.search).get('customer_session_token')
      if (token) {
        const data = await apiGet<{ items?: FailedOrderData[] }>(
          `${POLAR_URL}/v1/customer-portal/orders?limit=1&sorting=-created_at`,
          { headers: { Authorization: `Bearer ${token}` } }
        )

        if (data?.items && data.items.length > 0) {
          setOrderData(data.items[0])
        }
      }
    } catch (error) {
      console.error('Failed to fetch order:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {

    fetchFailedOrder()

    // Generate error particles
    const errorParticles: ErrorParticle[] = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 0.5,
      duration: 3 + Math.random() * 2,
    }))
    setParticles(errorParticles)
  }, [])

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount / 100)
  }

  const handleRetry = () => {
    // Add retry logic or redirect to checkout
    window.history.back()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-destructive/5 via-destructive/10 to-destructive/5 relative">
      {/* Animated background elements */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div ref={blob1Ref} className="absolute top-20 left-10 w-72 h-72 bg-destructive/20 rounded-full mix-blend-multiply filter blur-xl opacity-20" style={{ willChange: 'transform' }} />
        <div ref={blob2Ref} className="absolute top-40 right-10 w-72 h-72 bg-destructive/30 rounded-full mix-blend-multiply filter blur-xl opacity-20" style={{ willChange: 'transform' }} />
        <div ref={blob3Ref} className="absolute -bottom-8 left-1/2 w-72 h-72 bg-destructive/25 rounded-full mix-blend-multiply filter blur-xl opacity-20" style={{ willChange: 'transform' }} />
      </div>

      {/* Error particles - CSS animation */}
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute w-1.5 h-1.5 bg-destructive/50 rounded-full error-particle"
          style={{
            left: `${particle.left}%`,
            animation: `error-particle-fall ${particle.duration}s linear ${particle.delay}s infinite`,
          }}
        />
      ))}

      <div className="relative w-full max-w-lg mx-auto px-4 py-8">
        <div
          ref={cardRef}
          style={{ opacity: 0, transform: 'translateY(30px)', willChange: 'transform, opacity' }}
        >
          <Card className="bg-card backdrop-blur-sm shadow-2xl">
            <CardContent className="p-6 md:p-8">
              {/* Error Icon */}
              <div ref={iconRef} className="flex justify-center mb-4" style={{ transform: 'scale(0)', willChange: 'transform' }}>
                <div className="relative">
                  <div className="absolute inset-0 bg-destructive rounded-full blur-xl opacity-40 icon-glow" style={{ animation: 'error-icon-glow 2s ease-in-out infinite' }} />
                  <div className="relative bg-destructive rounded-full p-3 shadow-lg">
                    <XCircle
                      className="w-12 h-12 md:w-14 md:h-14 text-destructive-foreground"
                      strokeWidth={2.5}
                    />
                  </div>
                </div>
              </div>

              {/* Error Message */}
              <div className="text-center mb-6">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-destructive/10 text-destructive rounded-full text-xs font-medium mb-3">
                  <AlertTriangle className="w-3 h-3" />
                  <span>Payment Failed</span>
                </div>
                <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                  Payment Unsuccessful
                </h1>
                <p className="text-muted-foreground text-sm">
                  We couldn't process your payment. Please try again.
                </p>
              </div>

              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="w-10 h-10 border-4 border-destructive/30 border-t-destructive rounded-full loading-spinner" style={{ animation: 'spin 1s linear infinite' }} />
                </div>
              ) : (
                <>
                  {/* Error Details */}
                  <div>
                    <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-4 mb-4">
                      <div className="flex items-start gap-3 mb-3">
                        <div className="bg-destructive/10 p-1.5 rounded-md mt-0.5">
                          <AlertTriangle className="w-4 h-4 text-destructive" />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-foreground text-sm mb-1">
                            Payment could not be processed
                          </p>
                          <p className="text-xs text-muted-foreground">
                            This could be due to insufficient funds, an expired card, or incorrect
                            payment details.
                          </p>
                        </div>
                      </div>
                    </div>

                    {orderData && (
                      <div className="bg-secondary rounded-lg p-4 mb-4 border">
                        <h3 className="font-semibold text-foreground text-sm mb-3">
                          Attempted Purchase
                        </h3>
                        <div className="space-y-3">
                          {orderData.product && (
                            <div className="flex justify-between items-center">
                              <span className="text-muted-foreground text-xs">Product</span>
                              <span className="text-foreground text-sm font-medium">
                                {orderData.product.name}
                              </span>
                            </div>
                          )}
                          {orderData.total_amount && orderData.currency && (
                            <div className="flex justify-between items-center">
                              <span className="text-muted-foreground text-xs">Amount</span>
                              <span className="text-foreground text-sm font-semibold">
                                {formatAmount(orderData.total_amount, orderData.currency)}
                              </span>
                            </div>
                          )}
                          {orderData.invoice_number && (
                            <div className="flex justify-between items-center">
                              <span className="text-muted-foreground text-xs">Reference</span>
                              <span className="text-foreground text-sm font-mono">
                                {orderData.invoice_number}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Common Issues */}
                    <div className="bg-accent/50 rounded-lg p-4 mb-4 border">
                      <h3 className="font-semibold text-foreground text-sm mb-3">Common Issues</h3>
                      <ul className="space-y-2 text-xs text-muted-foreground">
                        <li className="flex items-start gap-2">
                          <span className="text-destructive mt-0.5">•</span>
                          <span>Insufficient funds in your account</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-destructive mt-0.5">•</span>
                          <span>Incorrect card details or expired card</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-destructive mt-0.5">•</span>
                          <span>Payment method not supported</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-destructive mt-0.5">•</span>
                          <span>Bank declined the transaction</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2">
                    <Button
                      onClick={handleRetry}
                      className="w-full h-11 text-sm font-medium shadow-lg"
                    >
                      <RefreshCcw className="w-4 h-4 mr-2" />
                      Try Again
                    </Button>

                    <Button
                      variant="outline"
                      onClick={() => window.history.back()}
                      className="w-full h-11 text-sm"
                    >
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      Go Back
                    </Button>
                  </div>
                </>
              )}

              {/* Footer Message */}
              <div className="mt-6 pt-4 border-t text-center">
                <p className="text-xs text-muted-foreground mb-2">
                  No charges were made to your account
                </p>
                <p className="text-xs text-muted-foreground">
                  Need help?{' '}
                  <a href="#" className="text-destructive hover:underline font-medium">
                    Contact Support
                  </a>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      <style>{`
        @keyframes error-particle-fall {
          to { transform: translateY(100vh) rotate(360deg); opacity: 0; }
        }
        .error-particle { transform: translateY(-10px); opacity: 0.8; }
        @keyframes error-icon-glow {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.2); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
