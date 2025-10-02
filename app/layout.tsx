import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'LostDrop',
  description: 'Created by LostDrop',
  generator: 'LostDrop',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
