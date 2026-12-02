import './globals.css';
import type { Metadata, Viewport } from 'next';
export const metadata:Metadata={title:'LifeHub — Личный центр управления жизнью',description:'Бюджет, привычки, задачи, календарь, цели, аналитика, здоровье и заметки в одном месте',manifest:'/manifest.webmanifest',appleWebApp:{capable:true,title:'LifeHub',statusBarStyle:'default'}};
export const viewport:Viewport={width:'device-width',initialScale:1,themeColor:'#3779f6'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="ru"><body>{children}</body></html>;}
