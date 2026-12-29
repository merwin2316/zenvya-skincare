'use client';
import {motion} from 'motion/react';
import {useSafeReducedMotion} from './use-reduced-motion';

export function Reveal({children,className=''}:{children:React.ReactNode;className?:string}){const reduced=useSafeReducedMotion();return <motion.div className={className} initial={reduced?false:{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.08}} transition={{duration:.65,ease:'easeOut'}}>{children}</motion.div>}
