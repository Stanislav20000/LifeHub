import { prisma } from '@/lib/prisma';
import { currentUserId } from '@/lib/auth';
import { fail } from '@/lib/api';
import { NextResponse } from 'next/server';
import { recordSchema } from '../route';
async function owner(id:string){const userId=await currentUserId();if(!userId)return false;return !!await prisma.record.findFirst({where:{id,userId},select:{id:true}});}
export async function PATCH(req:Request,{params}:{params:Promise<{id:string}>}){const {id}=await params;if(!await owner(id))return fail('Запись не найдена',404);
 try{const p=recordSchema.partial().safeParse(await req.json());if(!p.success)return fail('Некорректные данные');const {date,...data}=p.data;
 const r=await prisma.record.update({where:{id},data:{...data,...(date?{date:new Date(date)}:{})}});return NextResponse.json({record:{...r,amount:r.amount?.toNumber()??null}});
 }catch{return fail('Не удалось обновить запись',500);}}
export async function DELETE(_req:Request,{params}:{params:Promise<{id:string}>}){const {id}=await params;if(!await owner(id))return fail('Запись не найдена',404);await prisma.record.delete({where:{id}});return NextResponse.json({ok:true});}
