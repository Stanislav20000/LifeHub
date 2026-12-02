import { prisma } from '@/lib/prisma';
import { setSession } from '@/lib/auth';
import { fail } from '@/lib/api';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
const schema=z.object({email:z.string().email().max(254),password:z.string().min(10).max(128),name:z.string().trim().min(1).max(80)});
export async function POST(req:Request){
 try { const data=schema.safeParse(await req.json());if(!data.success)return fail('Проверьте имя, email и пароль (минимум 10 символов).');
 const email=data.data.email.toLowerCase(); if(await prisma.user.findUnique({where:{email}}))return fail('Email уже зарегистрирован',409);
 const user=await prisma.user.create({data:{email,name:data.data.name,passwordHash:await bcrypt.hash(data.data.password,12)}});
 await setSession(user.id);return NextResponse.json({user:{id:user.id,name:user.name,email:user.email}});
 }catch{return fail('Не удалось создать аккаунт',500);}
}
