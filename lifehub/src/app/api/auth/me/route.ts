import { currentUserId } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
export async function GET(){const id=await currentUserId();if(!id)return NextResponse.json({user:null});const user=await prisma.user.findUnique({where:{id},select:{id:true,email:true,name:true}});return NextResponse.json({user});}
