import { adminDb } from 'src/firebaseAdmin'

export async function getConfig() {
    const doc = await adminDb().collection('config').doc('env').get()
    return doc.data() as { bucket: string }
}
