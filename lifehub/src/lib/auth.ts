import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
const key = () => {
 const s=process.env.AUTH_SECRET;
 if (!s || s.length < 32) throw new Error('AUTH_SECRET must have 32+ characters');
 return new TextEncoder().encode(s);
};
export async function setSession(id:string){
 const token=await new SignJWT({sub:id}).setProtectedHeader({alg:'HS256'}).setIssuedAt().setExpirationTime('7d').sign(key());
 (await cookies()).set('lifehub_session',token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:604800});
}
export async function currentUserId():Promise<string|null>{
 try { const token=(await cookies()).get('lifehub_session')?.value; if(!token)return null;
 const {payload}=await jwtVerify(token,key()); return typeof payload.sub==='string'?payload.sub:null;
 }catch{return null;}
}
