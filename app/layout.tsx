import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'Niche Lab | ニッチ市場アナライザー',description:'Instagramの実データから、市場の次の仮説を見つける。'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="ja"><body>{children}</body></html>}
