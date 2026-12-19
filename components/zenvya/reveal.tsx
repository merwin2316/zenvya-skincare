'use client';
import {motion,useReducedMotion} from 'motion/react';
export function Reveal({children,className=''}:{children:React.ReactNode;className?:string}){const reduced=useReducedMotion();return <motion.div className={className} initial={reduced?false:{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.08}} transition={{duration:.65,ease:'easeOut'}}>{children}</motion.div>}
