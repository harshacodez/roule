import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import {
  EmojiPicker,
  EmojiPickerContent,
  EmojiPickerFooter,
  EmojiPickerSearch,
} from '@/components/ui/emoji-picker'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { SendChatMessage } from '@/helpers/sockets'
import { cn } from '@/lib/utils'
import useGameStore from '@/stores/gameStore'
import { useUserStore } from '@/stores/userStore'
import { useChatSettingsStore } from '@/stores/chatSettingsStore'
import { profanity } from '@2toad/profanity'
import { animate } from '@/lib/motion'
import { Send, Smile } from 'lucide-react'
import React, { forwardRef, memo, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import Gif from './Gif'

export interface ChatRef {
  addMessage: (text: string, name: string) => void
}

// Memoized message component for better performance. displayContents is the string to show (censored or raw).
const ChatMessage = memo(({
  message,
  displayContents,
  isOwn,
  showAvatar,
}: {
  message: { id: string; uid: string; contents: string; name: string }
  displayContents: string
  isOwn: boolean
  showAvatar: boolean
}) => {
  const isGif = displayContents.match(/^https?:\/\/.*\.gif$/i)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (ref.current) animate(ref.current, { opacity: 1, transform: 'translateY(0) scale(1)' }, { duration: 0.2 })
  }, [message.id])

  return (
    <div
      ref={ref}
      key={message.id}
      className={cn('flex items-end gap-2', isOwn ? 'flex-row-reverse' : 'flex-row')}
      style={{ opacity: 0, transform: 'translateY(10px) scale(0.95)', willChange: 'transform, opacity' }}
    >
      {/* Avatar */}
      <div
        className={cn(
          'w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 shadow-sm',
          isOwn
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-muted-foreground',
          !showAvatar && 'opacity-0'
        )}
      >
        {message.name.slice(0, 2).toUpperCase()}
      </div>

      <div
        className={cn('flex flex-col max-w-[75%]', isOwn ? 'items-end' : 'items-start')}
      >
        {showAvatar && (
          <span className="text-[10px] text-zinc-500 mb-1 px-1">{message.name}</span>
        )}
        <div
          className={cn(
            'relative px-3 py-2 text-sm shadow-md break-all whitespace-pre-wrap overflow-hidden',
            isOwn
              ? 'bg-primary text-primary-foreground rounded-2xl rounded-br-sm'
              : 'bg-muted text-muted-foreground rounded-2xl rounded-bl-sm',
            isGif &&
              'p-0 bg-transparent border-none shadow-none rounded-lg overflow-hidden'
          )}
        >
          {isGif ? (
            <div className="relative inline-block">
              <img
                src={displayContents}
                alt="GIF"
                className="max-w-full h-auto object-cover rounded-lg"
                loading="lazy"
              />
              <img
                src="/klipygif.png"
                alt="Klipy"
                className="absolute bottom-1 right-1 h-[8%] min-h-[12px] max-h-[18px] opacity-80 hover:opacity-100 transition-opacity pointer-events-none"
              />
            </div>
          ) : (
            displayContents
          )}
        </div>
      </div>
    </div>
  )
})
ChatMessage.displayName = 'ChatMessage'

const ChatInterface = forwardRef<ChatRef>((_, ref) => {
  const [newMessage, setNewMessage] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const scrollViewportRef = useRef<HTMLDivElement>(null)
  const chatMessages = useGameStore((state) => state.chatMessages)
  const userId = useUserStore((state) => state.user?.id)
  const [isOpen, setIsOpen] = useState(false)
  const mutedUids = useChatSettingsStore((s) => s.mutedUids)
  const profanityEnabled = useChatSettingsStore((s) => s.profanityEnabled)

  const visibleMessages = chatMessages.filter((m) => !mutedUids.includes(m.uid))

  const getDisplayContents = useCallback(
    (contents: string) => {
      const isGif = /^https?:\/\/.*\.gif$/i.test(contents)
      if (isGif) return contents
      return profanityEnabled ? profanity.censor(contents) : contents
    },
    [profanityEnabled]
  )

  /** Scroll to bottom inside the chat panel only — avoid scrollIntoView (it scrolls page/ancestors). */
  useEffect(() => {
    const root = scrollViewportRef.current
    if (!root) return
    root.scrollTo({ top: root.scrollHeight, behavior: 'smooth' })
  }, [visibleMessages.length])

  /** Add new chat message */
  const addMessage = useCallback((text: string, name: string) => {
    const store = useGameStore.getState()
    const user = useUserStore.getState().user
    store.setChatMessages([
      ...store.chatMessages,
      {
        id: crypto.randomUUID(),
        uid: user.id,
        contents: text,
        name,
      },
    ])
  }, [])

  useImperativeHandle(ref, () => ({
    addMessage,
  }), [addMessage])

  /** Send message handler */
  const handleSendMessage = useCallback((e: React.FormEvent) => {
    e.preventDefault()
    if (newMessage.trim() === '') return
    SendChatMessage(newMessage)
    setNewMessage('')
  }, [newMessage])

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessage(e.target.value)
  }, [])

  const handleEmojiSelect = useCallback(({ emoji }: { emoji: string }) => {
    setNewMessage((prev) => (prev + emoji).slice(0, 150))
  }, [])

  const handleGifSelect = useCallback((gif: { url: string }) => {
    SendChatMessage(gif.url)
    setIsOpen(false)
  }, [])

  const handleOpenChange = useCallback((open: boolean) => {
    setIsOpen(open)
  }, [])

  return (
    <div className="flex h-full w-full justify-center border-none items-stretch">
      <Card className="flex flex-col h-full w-full border-none py-0 gap-0">
        {/* content is scrollable, anchored bottom */}
        <CardContent
          ref={scrollViewportRef}
          className="flex-1 overflow-y-auto px-3 pb-1 scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent bg-card"
          style={{
            scrollbarWidth: 'thin',
            scrollbarColor: 'rgb(63 63 70) transparent',
            display: 'flex',
            flexDirection: 'column',
            WebkitOverflowScrolling: 'touch',
            touchAction: 'pan-y',
            overscrollBehavior: 'contain',
          }}
        >
          {/* top spacer grows to push messages down */}
          <div className="flex flex-col mt-auto space-y-2">
            {visibleMessages.map((message, index) => {
              const isOwn = message.uid === userId
              const showAvatar = index === 0 || visibleMessages[index - 1].uid !== message.uid
              const displayContents = getDisplayContents(message.contents)

              return (
                <ChatMessage
                  key={message.id}
                  message={message}
                  displayContents={displayContents}
                  isOwn={isOwn}
                  showAvatar={showAvatar}
                />
              )
            })}
            <div ref={messagesEndRef} />
          </div>
        </CardContent>

        {/* footer cleanly pinned bottom */}
        <CardFooter className="px-2 py-1.5 !pt-1.5 border-t border-border bg-secondary">
          <form onSubmit={handleSendMessage} className="flex w-full items-center gap-1.5">
            <div className="relative flex-1">
              <Input
                type="text"
                placeholder="Type a message..."
                value={newMessage}
                onChange={handleInputChange}
                maxLength={150}
                className="w-full pr-12 bg-background border-border focus:border-primary focus:ring-primary/20 transition-all rounded-xl"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground pointer-events-none">
                {newMessage.length}/150
              </span>
            </div>
            <Popover modal={false} onOpenChange={handleOpenChange} open={isOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" type="button">
                  <Smile className="h-4 w-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className="z-[10000] w-[95vw] sm:w-[400px] md:w-[500px] p-0 max-h-[70vh] flex flex-col min-h-0"
                align="end"
                side="top"
              >
                <Tabs defaultValue="emojis" className="w-full flex flex-col min-h-0 flex-1 min-w-0">
                  <TabsContent value="emojis" className="flex-1 min-h-0 overflow-hidden flex flex-col mt-0 data-[state=inactive]:hidden">
                    <EmojiPicker
                      className="max-h-[40vh] sm:h-[342px] w-full flex flex-col min-h-0 overflow-hidden"
                      onEmojiSelect={handleEmojiSelect}
                    >
                      <EmojiPickerSearch />
                      <EmojiPickerContent className="min-h-0 flex-1" />
                      <EmojiPickerFooter />
                    </EmojiPicker>
                  </TabsContent>
                  <TabsContent value="gifs" className="flex-1 min-h-0 overflow-hidden flex flex-col mt-0 data-[state=inactive]:hidden">
                    <Gif onSelect={handleGifSelect} className="flex-1 min-h-0 overflow-hidden" />
                  </TabsContent>
                  <TabsList className="w-full justify-start rounded-none border-t bg-transparent p-0">
                    <TabsTrigger
                      value="emojis"
                      className="flex-1 rounded-none border-r data-[state=active]:bg-muted"
                    >
                      <Smile className="h-4 w-4 mr-2" />
                      Emojis
                    </TabsTrigger>
                    <TabsTrigger
                      value="gifs"
                      className="flex-1 rounded-none data-[state=active]:bg-muted"
                    >
                      <span className="text-xs font-bold mr-2">GIF</span>
                      GIFs
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </PopoverContent>
            </Popover>

            <Button type="submit" size="icon">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </CardFooter>
      </Card>
    </div>
  )
})

ChatInterface.displayName = 'ChatInterface'
export default memo(ChatInterface)
