'use client'
import { Heading } from '@entur/typography'
import { useEffect, useState } from 'react'

function WordCarousel() {
    const words = ['resepsjonen', 'skolen', 'biblioteket', 'treningssenteret']
    const [currentWordIndex, setCurrentWordIndex] = useState(0)
    const [fade, setFade] = useState(true)

    useEffect(() => {
        const interval = setInterval(() => {
            setFade(false)

            setTimeout(() => {
                setCurrentWordIndex((currentWordIndex + 1) % words.length)
                setFade(true)
            }, 1000)
        }, 4000)

        return () => clearInterval(interval)
    }, [currentWordIndex, words.length])

    return (
        <Heading
            variant="title-1"
            as="span"
            className={`block mt-4 transform !font-normal italic transition-all duration-1000 ease-in-out ${
                fade ? '-translate-y-4 opacity-100' : '-translate-y-6 opacity-0'
            }`}
        >
            {words[currentWordIndex]}
        </Heading>
    )
}

export { WordCarousel }
