// app/layout.tsx
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Chi Tiêu FPT - Quản lý chi tiêu học sinh',
  description: 'Ứng dụng theo dõi và bình chọn chi tiêu dành cho học sinh FPT High School Hòa Lạc',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="vi">
      <body className="antialiased">{children}</body>
    </html>
  )
}
