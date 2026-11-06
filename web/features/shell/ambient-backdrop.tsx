'use client'

import { motion, useReducedMotion } from '@/shared/motion/react'
import Image from 'next/image'

const IMAGES = [
  '/original-f7d961dcef1d33c91b5444cfa09f3483.webp',
  '/original-a1403d628d9578839d37ccc7eca0f99f.webp',
  '/original-35acc60d13bcecc30ba9a3af936d5792.webp',
]

export function AmbientBackdrop({ index = 0 }: { index?: number }) {
  const reduce = useReducedMotion()
  const src = IMAGES[index % IMAGES.length]!
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <motion.div
        className="absolute -right-[10%] -top-[20%] h-[70vh] w-[70vw] opacity-[0.18] blur-2xl"
        animate={
          reduce
            ? { transform: 'translateY(0px)' }
            : {
                transform: [
                  'translateY(0px)',
                  'translateY(24px)',
                  'translateY(0px)',
                ],
              }
        }
        transition={
          reduce
            ? { duration: 0 }
            : { duration: 14, repeat: Infinity, ease: 'easeInOut' }
        }
      >
        <Image src={src} alt="" fill className="object-cover" priority sizes="70vw" />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background" />
    </div>
  )
}
