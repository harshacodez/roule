import { Clock, Loader2, RotateCw, WifiOff } from 'lucide-react';
import useGameStore from '@/stores/gameStore';
import { connectToGame } from '@/helpers/sockets';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import { useEffect, useState, useRef } from 'react';
import { animate } from '@/lib/motion';

interface DisconnectOverlayProps {
  gameId?: string;
}

export default function DisconnectOverlay({ gameId }: DisconnectOverlayProps) {
  const connectionStatus = useGameStore((state) => state.connectionStatus);
  const [cooldown, setCooldown] = useState(0);
  const wasAttempting = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null)
  const iconRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  const isReconnecting = connectionStatus === 'reconnecting';

  // When connection status changes
  useEffect(() => {
    // If connected, reset everything
    if (connectionStatus === 'connected') {
      setCooldown(0);
      wasAttempting.current = false;
      return;
    }

    // Capture the moment we transition from 'reconnecting' -> 'disconnected'
    // This implies a failed attempt
    if (connectionStatus === 'disconnected' && wasAttempting.current) {
      wasAttempting.current = false;
      setCooldown(10);
    }
  }, [connectionStatus]);

  // Cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const interval = setInterval(() => {
      setCooldown(prev => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [cooldown]);

  const handleReconnect = () => {
    if (cooldown > 0) return;
    
    // Set flag so we know to trigger cooldown if this fails
    wasAttempting.current = true;
    
    // Optimistically show reconnecting state (socket helper might take a split second to update store)
    useGameStore.getState().setConnectionStatus('reconnecting');
    
    if (gameId) {
      connectToGame(gameId);
    } else {
      window.location.reload();
    }
  };
  useEffect(() => {
    if (containerRef.current) animate(containerRef.current, { opacity: 1, scale: 1 }, { duration: 0.25 })
  }, [])
  useEffect(() => {
    if (!iconRef.current) return
    if (isReconnecting) {
      animate(iconRef.current, { rotate: 360 }, { duration: 2, repeat: Infinity, easing: 'linear' })
    }
  }, [isReconnecting])
  useEffect(() => {
    if (!ringRef.current || !isReconnecting) return
    animate(ringRef.current, { scale: [1, 1.2], opacity: [1, 0] }, { duration: 1.5, repeat: Infinity })
  }, [isReconnecting])

  return (
    <div className={cn(
      "fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-xl",
      connectionStatus === 'connected' && "pointer-events-none opacity-0"
    )}>
      <div
        ref={containerRef}
        className="flex flex-col items-center max-w-md p-8 text-center"
        style={{ opacity: 0, transform: 'scale(0.9)', willChange: 'transform, opacity' }}
      >
        <div className="relative mb-6">
          <div
            ref={iconRef}
            className={cn(
              "w-20 h-20 rounded-full flex items-center justify-center",
              isReconnecting ? "bg-amber-500/10 text-amber-500" : "bg-destructive/10 text-destructive"
            )}
            style={{ willChange: 'transform' }}
          >
            {isReconnecting ? (
              <Loader2 className="w-10 h-10 animate-spin" />
            ) : (
              <WifiOff className="w-10 h-10" />
            )}
          </div>
          {isReconnecting && (
            <div
              ref={ringRef}
              className="absolute inset-0 rounded-full border-2 border-amber-500/30 pointer-events-none"
              style={{ willChange: 'transform, opacity' }}
            />
          )}
        </div>

        <h2 className="text-2xl font-bold bg-gradient-to-br from-white to-gray-400 bg-clip-text text-transparent mb-2">
          {isReconnecting ? 'Connecting...' : 'Disconnected'}
        </h2>
        
        <p className="text-gray-400 mb-8 leading-relaxed">
          {isReconnecting 
            ? 'Establishing connection to game server...' 
            : 'Connection was lost. Please check your internet and try again.'
          }
        </p>

        {!isReconnecting && (
          <Button 
            onClick={handleReconnect}
            disabled={cooldown > 0}
            size="lg"
            className={cn(
              "w-full font-semibold transition-all shadow-lg",
              cooldown > 0 
                ? "bg-muted text-muted-foreground cursor-not-allowed shadow-none" 
                : "bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-primary/20"
            )}
          >
            {cooldown > 0 ? (
              <>
                 <Clock className="w-5 h-5 mr-2" />
                 Retry in {cooldown}s
              </>
            ) : (
              <>
                <RotateCw className="w-5 h-5 mr-2" />
                Try Reconnecting
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
