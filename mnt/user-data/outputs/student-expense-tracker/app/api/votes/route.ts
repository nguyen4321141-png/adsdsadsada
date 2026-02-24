// app/api/votes/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

// POST /api/votes - Bình chọn cho khoản chi tiêu
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { expenseId, type, userId } = body

    if (!expenseId || !type || !userId) {
      return NextResponse.json({ error: 'Thiếu thông tin bình chọn' }, { status: 400 })
    }

    if (!['hop_ly', 'khong_hop_ly'].includes(type)) {
      return NextResponse.json({ error: 'Loại vote không hợp lệ' }, { status: 400 })
    }

    // Upsert: mỗi user chỉ vote 1 lần cho 1 expense, có thể thay đổi vote
    const vote = await prisma.vote.upsert({
      where: {
        expenseId_userId: { expenseId, userId },
      },
      update: { type },
      create: { expenseId, userId, type },
    })

    // Trả về tổng vote mới nhất
    const votes = await prisma.vote.findMany({ where: { expenseId } })
    return NextResponse.json({
      vote,
      summary: {
        hop_ly: votes.filter((v) => v.type === 'hop_ly').length,
        khong_hop_ly: votes.filter((v) => v.type === 'khong_hop_ly').length,
      },
    })
  } catch (error) {
    return NextResponse.json({ error: 'Lỗi khi bình chọn' }, { status: 500 })
  }
}

// DELETE /api/votes - Hủy bình chọn
export async function DELETE(req: NextRequest) {
  try {
    const { expenseId, userId } = await req.json()

    await prisma.vote.delete({
      where: { expenseId_userId: { expenseId, userId } },
    })

    const votes = await prisma.vote.findMany({ where: { expenseId } })
    return NextResponse.json({
      summary: {
        hop_ly: votes.filter((v) => v.type === 'hop_ly').length,
        khong_hop_ly: votes.filter((v) => v.type === 'khong_hop_ly').length,
      },
    })
  } catch (error) {
    return NextResponse.json({ error: 'Lỗi khi hủy bình chọn' }, { status: 500 })
  }
}
