"use client";
import Link from "next/link";
import {motion,useReducedMotion} from "framer-motion";
import UiIcon from "./UiIcon";
import type {UserRole} from "@/lib/authContext";

export const sections = {
  buyer: [["overview","Overview"],["actions","Action centre"],["tenders","My tenders"]],
  vendor: [["overview","Overview"],["actions","Action centre"],["receipts","My receipts"],["tenders","Opportunities"]],
  auditor: [["overview","Overview"],["actions","Action centre"],["approvals","Approval queue"],["tenders","Tender directory"],["activity","Chain activity"]],
  admin: [["overview","Overview"],["actions","Action centre"],["accounts","Accounts"],["automation","Automation"],["tenders","Tender directory"],["activity","Chain activity"]],
} as const;
export default function WorkspaceNav({role,active,onSelect,taskCount}:{role:UserRole;active:string;onSelect:(id:string)=>void;taskCount:number}) {
 const reduce=useReducedMotion();
 return <nav className="workspace-menu" aria-label="Workspace navigation">
   {sections[role].map(([id,label])=><button type="button" key={id} aria-current={active===id?"page":undefined} className={active===id?"selected":""} onClick={()=>onSelect(id)}>
     {active===id&&<motion.span className="workspace-nav-indicator" layoutId="workspace-selection" transition={reduce?{duration:0}:{type:"spring",stiffness:400,damping:36}}/>}
     <UiIcon name={id}/><span className="workspace-menu-label">{label}</span>{id==="actions"&&taskCount>0&&<span className="workspace-count">{taskCount}</span>}
   </button>)}
   <div className="workspace-nav-divider"/><Link href="/tenders"><UiIcon name="external"/>Browse marketplace</Link>
   {role==="buyer"&&<Link href="/tenders/new" className="workspace-create"><UiIcon name="plus"/>Create tender</Link>}
   <Link href="/transparency"><UiIcon name="approvals"/>Transparency</Link>
   <Link href={`/guide/${role}`}><UiIcon name="receipts"/>My user guide</Link>
 </nav>;
}
