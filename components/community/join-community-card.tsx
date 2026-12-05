import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Instagram, Facebook, Youtube, Send, MessageCircle } from "lucide-react"

type Props = {
  className?: string
}

export function JoinCommunityCard({ className }: Props) {
  // Note: Replace these links with your real community URLs when ready.
  const links = {
    whatsapp: "https://chat.whatsapp.com/your-community-link",
    telegram: "https://t.me/your_channel",
    instagram: "https://instagram.com/your_handle",
    facebook: "https://facebook.com/your_page",
    youtube: "https://youtube.com/@your_channel",
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-balance">Join Our Community</CardTitle>
        <CardDescription>Connect with peers, ask questions, and stay updated.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2">
        <Button asChild variant="secondary" className="justify-start">
          <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Join our WhatsApp community">
            <MessageCircle className="mr-2 h-4 w-4 text-primary" />
            WhatsApp Community
          </a>
        </Button>
        <Button asChild variant="secondary" className="justify-start">
          <a href={links.telegram} target="_blank" rel="noopener noreferrer" aria-label="Join our Telegram community">
            <Send className="mr-2 h-4 w-4 text-primary" />
            Telegram Community
          </a>
        </Button>
        <div className="h-px w-full bg-border my-1" aria-hidden />
        <Button asChild variant="outline" className="justify-start bg-transparent">
          <a href={links.instagram} target="_blank" rel="noopener noreferrer" aria-label="Follow us on Instagram">
            <Instagram className="mr-2 h-4 w-4 text-primary" />
            Follow on Instagram
          </a>
        </Button>
        <Button asChild variant="outline" className="justify-start bg-transparent">
          <a href={links.facebook} target="_blank" rel="noopener noreferrer" aria-label="Follow us on Facebook">
            <Facebook className="mr-2 h-4 w-4 text-primary" />
            Follow on Facebook
          </a>
        </Button>
        <Button asChild variant="outline" className="justify-start bg-transparent">
          <a href={links.youtube} target="_blank" rel="noopener noreferrer" aria-label="Subscribe on YouTube">
            <Youtube className="mr-2 h-4 w-4 text-primary" />
            Subscribe on YouTube
          </a>
        </Button>
      </CardContent>
    </Card>
  )
}
