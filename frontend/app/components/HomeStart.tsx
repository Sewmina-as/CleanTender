'use client';
import Link from 'next/link';
import {motion,useReducedMotion} from 'framer-motion';
import {useAuth} from '@/lib/authContext';
import {guides,roleOrder} from '@/lib/userGuides';
import UiIcon from './UiIcon';
/** Public visitors choose a role guide, not a role they are unauthorized to assume. */
export default function HomeStart(){const {user}=useAuth();const reduce=useReducedMotion();return <section id="start" className="lp-container lp-section home-start"><div className="lp-section-head"><div><span className="lp-eyebrow">START HERE</span><h2>What would you like to do?</h2></div><p>Choose the task that matches your role. Each guide tells you what you need and what to do next.</p></div><div className="home-start-grid">{roleOrder.map((r,i)=><motion.article className="home-start-card" key={r} initial={reduce?false:{opacity:0,y:8}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{duration:reduce?0:.24,delay:reduce?0:i*.04}}><span className={`guide-role-icon tone-${guides[r].color}`}><UiIcon name={guides[r].icon} size={26}/></span><h3>{r==='buyer'?'Buy goods or services':r==='vendor'?'Find work and bid':r==='auditor'?'Review and authorize':r==='admin'?'Operate the platform':'Explore public records'}</h3><p>{guides[r].intro}</p><Link className="dash-secondary" href={`/guide/${r}`}>{guides[r].title} guide <UiIcon name="arrow" size={18}/></Link>{user?.role===r&&<Link className="btn" href={guides[r].start}>My workspace →</Link>}</motion.article>)}</div></section>}
