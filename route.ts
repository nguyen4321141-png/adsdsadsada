// app/api/expenses/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

// GET /api/expenses - Lấy tất cả chi tiêu kèm số phiếu vote
export async function GET() {
  try {
    const expenses = await prisma.expense.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        votes: true,
      },
    })

    const result = expenses.map((exp) => ({
      id: exp.id,
      title: exp.title,
      amount: exp.amount,
      category: exp.category,
      createdAt: exp.createdAt,
      votes: {
        hop_ly: exp.votes.filter((v) => v.type === 'hop_ly').length,
        khong_hop_ly: exp.votes.filter((v) => v.type === 'khong_hop_ly').length,
      },
    }))

    return NextResponse.json(result)
  } catch (error) {
    return NextResponse.json({ error: 'Lỗi khi tải dữ liệu' }, { status: 500 })
  }
}

// POST /api/expenses - Thêm khoản chi tiêu mới
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { title, amount, category } = body

    if (!title || !amount || !category) {
      return NextResponse.json({ error: 'Thiếu thông tin bắt buộc' }, { status: 400 })
    }

    const expense = await prisma.expense.create({
      data: {
        title: String(title),
        amount: Number(amount),
        category: String(category),
      },
    })

    return NextResponse.json(expense, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Lỗi khi tạo khoản chi tiêu' }, { status: 500 })
  }
}
