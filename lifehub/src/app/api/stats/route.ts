import { currentUserId } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { fail } from '@/lib/api';
import { NextResponse } from 'next/server';
export async function GET(){const userId=await currentUserId();if(!userId)return fail('Необходим вход',401);
 const rows=await prisma.record.findMany({where:{userId},select:{section:true,amount:true,completed:true}});
 const income=rows.filter(x=>x.section==='BUDGET'&&Number(x.amount)>0).reduce((a,x)=>a+Number(x.amount),0);
 const expenses=rows.filter(x=>x.section==='BUDGET'&&Number(x.amount)<0).reduce((a,x)=>a-Math.abs(Number(x.amount)),0);
 const habits=rows.filter(x=>x.section==='HABITS');const tasks=rows.filter(x=>x.section==='TASKS');
 return NextResponse.json({income,expenses,balance:income+expenses,habitsDone:habits.filter(x=>x.completed).length,habitsTotal:habits.length,tasksDone:tasks.filter(x=>x.completed).length,tasksTotal:tasks.length,total:rows.length});}
