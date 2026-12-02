import { prisma } from '@/lib/prisma';
import { currentUserId } from '@/lib/auth';
import { fail } from '@/lib/api';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { Section } from '@prisma/client';
export const recordSchema=z.object({section:z.nativeEnum(Section),title:z.string().trim().min(1).max(180),amount:z.number().finite().min(-1000000000).max(1000000000).nullable().optional(),category:z.string().max(80).nullable().optional(),description:z.string().max(10000).nullable().optional(),date:z.string().datetime().optional(),completed:z.boolean().optional(),target:z.number().finite().nullable().optional(),unit:z.string().max(40).nullable().optional()});
export async function GET(req:Request){const userId=await currentUserId();if(!userId)return fail('Необходим вход',401);
 const section=new URL(req.url).searchParams.get('section');
 if(section && !Object.values(Section).includes(section as Section))return fail('Неизвестный раздел');
 const records=await prisma.record.findMany({where:{userId,...(section?{section:section as Section}:{})},orderBy:{date:'desc'},take:500});
 return NextResponse.json({records:records.map(r=>({...r,amount:r.amount?.toNumber()??null}))});}
export async function POST(req:Request){const userId=await currentUserId();if(!userId)return fail('Необходим вход',401);
 try {const parsed=recordSchema.safeParse(await req.json());if(!parsed.success)return fail('Проверьте поля записи');const {date,...data}=parsed.data;
 const r=await prisma.record.create({data:{...data,userId,...(date?{date:new Date(date)}:{})}});return NextResponse.json({record:{...r,amount:r.amount?.toNumber()??null}},{status:201});
 }catch{return fail('Ошибка сохранения',500);}}
