import { NextResponse } from "next/server"
import { prisma } from "@/app/lib/prisma"
// import { hashPassword } from "@/lib/auth/password"
// import { signToken } from "@/lib/auth/jwt"

export async function POST(req: Request) {
  const { email, password, name } = await req.json()

  if (!email || !password) {
    return NextResponse.json(
      { message: "Email and password required" },
      { status: 400 }
    )
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
  })

  if (existingUser) {
    return NextResponse.json(
      { message: "User already exists" },
      { status: 409 }
    )
  }

  const hashedPassword = await hashPassword(password)

  const user = await prisma.user.create({
    data: {
      email,
      name,
      password: hashedPassword,
    },
  })

  const token = signToken({ userId: user.id })

  const response = NextResponse.json({
    id: user.id,
    email: user.email,
    name: user.name,
  })

  response.cookies.set("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  })

  return response
}
