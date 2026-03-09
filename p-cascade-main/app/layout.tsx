import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/toaster'
import { NotificationProvider } from '@/components/notifications/NotificationProvider'
import { config } from '@/lib/config'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'CampusHub Cascade',
  description: 'Campus issue tracking system'
}

export default function RootLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {config.features.enableNotifications ? (
          <NotificationProvider>
            {children}
          </NotificationProvider>
        ) : (
          children
        )}
        <Toaster />
      </body>
    </html>
  )
}



