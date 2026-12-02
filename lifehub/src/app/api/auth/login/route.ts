import { prisma } from '@/lib/prisma';
import { setSession } from '@/lib/auth';
import { fail } from '@/lib/api';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
export async function POST(req:Request){
 try { const body=await req.json();if(typeof body.email!=='string'||typeof body.password!=='string')return fail('Неверные данные');
 const user=await prisma.user.findUnique({where:{email:body.email.toLowerCase()}});
 if(!user || !(await bcrypt.compare(body.password,user.passwordHash)))return fail('Неверный email или пароль',401);
 await setSession(user.id);return NextResponse.json({user:{id:user.id,name:user.name,email:user.email}});
 }catch{return fail('Ошибка входа',500);}
}
