'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {request} from '@/lib/api';
import {money,type Contract} from '@/lib/contracts';
export default function ContractAward({tenderId,role,userId}:{tenderId:number;role:string;userId:number}){const [data,setData]=useState<Contract|null>(null);useEffect(()=>{let alive=true;setData(null);request<Contract>(`/contracts/${tenderId}`).then(d=>{if(alive)setData(d)}).catch(()=>{});return()=>{alive=false}},[tenderId,userId,role]);if(!data)return null;return <article className="award-glass"><div><span className="dash-kicker">AWARD RECORDED</span><h2>{role==='vendor'?'You won this tender!':data.supplier?.organization||data.supplier?.name||'Winning supplier identity unresolved'}</h2><p>{data.supplier?'Winning supplier linked to the recorded award.':'This award has no verified account association.'} · {money(data.winning_bid)}</p></div><Link className="btn" href={`/contracts/${tenderId}`}>Open contract →</Link></article>}
