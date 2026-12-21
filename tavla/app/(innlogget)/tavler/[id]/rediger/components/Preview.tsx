'use client'
import { useEffect, useRef, useState } from 'react'

export type ScreenSize = { width: number; height: number }

export function Preview({
    boardLink,
    screen,
}: {
    boardLink: string
    screen: ScreenSize
}) {
    const containerRef = useRef<HTMLElement>(null)
    const [available, setAvailable] = useState<ScreenSize | null>(null)

    useEffect(() => {
        const container = containerRef.current
        if (!container) return

        const observer = new ResizeObserver(([entry]) => {
            if (!entry) return
            setAvailable({
                width: entry.contentRect.width,
                height: entry.contentRect.height,
            })
        })
        observer.observe(container)
        return () => observer.disconnect()
    }, [])

    const scale = available
        ? Math.min(
              available.width / screen.width,
              available.height / screen.height,
          )
        : 0

    return (
        <section
            ref={containerRef}
            className="flex h-full w-full min-h-0 min-w-0 items-center justify-center"
            aria-label="Forhåndsvisning av tavle"
        >
            <div
                className="previewContainer relative overflow-hidden !p-0 !rounded-none"
                style={{
                    width: screen.width * scale,
                    height: screen.height * scale,
                }}
            >
                <iframe
                    className="absolute left-0 top-0 origin-top-left border-0"
                    style={{
                        width: screen.width,
                        height: screen.height,
                        transform: `scale(${scale})`,
                    }}
                    title="Forhåndsvisning av tavle"
                    src={boardLink}
                    sandbox="allow-scripts allow-same-origin"
                    referrerPolicy="no-referrer"
                    tabIndex={-1}
                />
            </div>
            <p className="sr-only" aria-live="polite">
                {`Viser tavla slik den ser ut på en skjerm med oppløsning ${screen.width} ganger ${screen.height} piksler`}
            </p>
        </section>
    )
}
