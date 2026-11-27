"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {motion,useReducedMotion} from "framer-motion";
import {useAuth} from "@/lib/authContext";
import AccountControls from "./AccountControls";
import WalletModal from "./WalletModal";
import UiIcon from "./UiIcon";

const publicLinks = [["Explore tenders","/tenders"],["Transparency","/transparency"],["User guides","/guide"],["About","/about"],["Help","/help"]] as const;
/** A single adaptive navigation system. The brand always leads home. */
export default function SiteHeader(_props:{links?:[string,string][];stuck?:boolean}) {
 const {user}=useAuth();const path=usePathname()??"/";const reduced=useReducedMotion();
 const [open,setOpen]=useState(false);const ref=useRef<HTMLElement>(null);
 useEffect(()=>setOpen(false),[path,user?.id]);
 useEffect(()=>{const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false);};const outside=(e:PointerEvent)=>{if(ref.current&&!ref.current.contains(e.target as Node))setOpen(false);};document.addEventListener("keydown",close);document.addEventListener("pointerdown",outside);return()=>{document.removeEventListener("keydown",close);document.removeEventListener("pointerdown",outside);};},[]);
 const links=user?[["Workspace",`/dashboard/${user.role}`],...publicLinks]:[...publicLinks,["Join as vendor","/register"]];
 const active=(href:string)=>path===href||path.startsWith(`${href}/`);
 return <><header className="product-nav" ref={ref}><nav className="product-nav-inner" aria-label="Main navigation"><Link href="/" className="logo" aria-label="CleanTender home"><span className="logo-mark"/><span className="brand-wordmark">CleanTender<small>BY HOROSYX</small></span></Link><div className="product-nav-links" id="desktop-nav">{links.filter(([,href])=>href!=="/register").map(([label,href])=><Link key={href} href={href} aria-current={active(href)?"page":undefined} className={active(href)?"selected":""}>{label}{active(href)&&<motion.span layoutId="main-nav-active" className="nav-active-marker" transition={reduced?{duration:0}:{type:"spring",stiffness:440,damping:38}}/>}</Link>)}</div><div className="product-nav-actions"><AccountControls/><button type="button" className="icon-button mobile-nav-button" aria-label={open?"Close navigation":"Open navigation"} aria-controls="mobile-nav" aria-expanded={open} onClick={()=>setOpen(v=>!v)}><UiIcon name={open?"close":"menu"}/></button></div></nav>{open&&<motion.nav id="mobile-nav" className="mobile-nav-panel" aria-label="Mobile navigation" initial={reduced?false:{opacity:0,y:-6}} animate={{opacity:1,y:0}}>{links.map(([label,href])=><Link key={href} href={href} aria-current={active(href)?"page":undefined} onClick={()=>setOpen(false)}>{label}<UiIcon name="arrow" size={18}/></Link>)}</motion.nav>}</header><WalletModal/></>;
}
