import { TurnableIcon } from 'node_modules/@entur/icons/dist'
import type { LayoutValue } from './validation'

type Props = {
    value: LayoutValue
    tileCount: number
}

const PREVIEW_CLASSNAME = 'h-20 w-28 gap-1 bg-secondary rounded-md p-1.5'

export function LayoutPreview({ value, tileCount }: Props) {
    const tiles = new Array(tileCount).fill(null)

    if (value === 'horizontal') {
        return (
            <div className={`flex flex-row ${PREVIEW_CLASSNAME}`}>
                {tiles.map((_, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: Static, identical boxes with no stable identity
                    <LayoutPreviewTile key={i} />
                ))}
            </div>
        )
    }

    if (value === 'vertical') {
        return (
            <div className={`flex flex-col ${PREVIEW_CLASSNAME}`}>
                {tiles.map((_, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: Static, identical boxes with no stable identity
                    <LayoutPreviewTile key={i} />
                ))}
            </div>
        )
    }

    if (value === 'highlight') {
        return (
            <div className={`flex flex-row ${PREVIEW_CLASSNAME}`}>
                <LayoutPreviewTile />
                <div className="flex flex-col gap-1 flex-1">
                    {tiles.slice(1).map((_, i) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: Static, identical boxes with no stable identity
                        <LayoutPreviewTile key={i} />
                    ))}
                </div>
            </div>
        )
    }

    if (value === 'grid') {
        return (
            <div
                className={`grid grid-cols-2 grid-rows-2 ${PREVIEW_CLASSNAME}`}
            >
                {tiles.map((_, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: Static, identical boxes with no stable identity
                    <LayoutPreviewTile key={i} />
                ))}
            </div>
        )
    }
    return (
        <div
            className={`flex flex-col justify-center items-center ${PREVIEW_CLASSNAME}`}
        >
            {' '}
            <TurnableIcon color="var(--tertiary-background-color)" size="40" />
        </div>
    )
}

function LayoutPreviewTile() {
    return <div className="bg-tertiary rounded-md flex-1 p-1" />
}
