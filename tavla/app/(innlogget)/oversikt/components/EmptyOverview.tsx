import { Heading } from '@entur/typography'
import leafs from 'assets/illustrations/leafs.svg'
import Image from 'next/image'

interface EmptyOverviewProps {
    text?: string
}

const EmptyOverview: React.FC<EmptyOverviewProps> = ({ text }) => {
    return (
        <div className="mb-20 flex h-full flex-col items-center justify-center gap-4">
            <Image src={leafs} alt="" className="mx-auto h-1/4 w-1/4" />
            <Heading as="h2" variant="subtitle-2" className="text-center">
                {text}
            </Heading>
        </div>
    )
}

export default EmptyOverview
