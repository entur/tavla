import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { getActiveBoardsFromRedis } from './backendUtils'
import { scheduledFunction } from './functions'

initializeApp()

export const updateLastActiveOnSchedule = scheduledFunction(
    '0 */6 * * *',
    undefined,
    async () => {
        const activeBoards = await getActiveBoardsFromRedis()
        const boardsCollection = getFirestore().collection('boards')

        const notDirectLinkBoards = activeBoards.clients.filter(
            (client) => !client.is_direct_link,
        )

        let successCount = 0

        const updatePromises = notDirectLinkBoards.map(async (client) => {
            try {
                await boardsCollection.doc(client.bid).update({
                    'meta.lastActiveTimestamp': client.last_seen ?? Date.now(),
                })
                successCount++
            } catch {
                console.log(
                    `Could not set lastActiveTimeStamp. Board ${client.bid} does not exist in database`,
                )
            }
        })

        await Promise.all(updatePromises)

        console.log(
            `Updated lastActive for ${successCount} boards at ${new Date().toISOString()}`,
        )
        console.log(`Total active boards from Redis: ${activeBoards.count}`)
    },
)
