import { ID, Permission, Role, Storage, Client } from 'node-appwrite'
import { getAppwriteSessionFn } from '../functions/auth'
import { createSessionClient } from './appwrite'
import { InputFile } from 'node-appwrite/file'

const APPWRITE_BUCKET_ID = process.env.APPWRITE_BUCKET_ID

export async function fileStorage() {
  if (!APPWRITE_BUCKET_ID) {
    throw new Error('Missing APPWRITE_BUCKET_ID environment variable')
  }

  const session = await getAppwriteSessionFn()

  if (!session) {
    console.error('No valid session found')
    return
  }

  const { storage } = await createSessionClient(session)

  return {
    create(userId: string, file: File) {
      return storage.createFile({
        bucketId: APPWRITE_BUCKET_ID,
        file,
        fileId: ID.unique(),
        permissions: [
          Permission.read(Role.user(userId)),
          Permission.update(Role.user(userId)),
          Permission.delete(Role.user(userId)),
        ],
      })
    },

    read(fileId: string) {
      return storage.getFileView({
        bucketId: APPWRITE_BUCKET_ID,
        fileId,
      })
    },

    delete(fileId: string) {
      return storage.deleteFile({
        bucketId: APPWRITE_BUCKET_ID,
        fileId,
      })
    },

    listFiles() {
      return storage.listFiles({
        bucketId: APPWRITE_BUCKET_ID,
      })
    },

    downloadFile(fileId: string) {
      return storage.getFileDownload({
        bucketId: APPWRITE_BUCKET_ID,
        fileId,
      })
    },
  }
}

// Admin storage for public form submissions (no auth required)
export async function adminFileStorage() {
  if (!APPWRITE_BUCKET_ID) {
    throw new Error('Missing APPWRITE_BUCKET_ID environment variable')
  }

  const endpoint = process.env.APPWRITE_ENDPOINT
  if (!endpoint) {
    throw new Error('APPWRITE_ENDPOINT is not set')
  }

  const projectId = process.env.APPWRITE_PROJECT_ID
  if (!projectId) {
    throw new Error('APPWRITE_PROJECT_ID is not set')
  }

  const apiKey = process.env.APPWRITE_API_KEY
  if (!apiKey) {
    throw new Error('APPWRITE_API_KEY is not set')
  }

  const client = new Client()
    .setEndpoint(endpoint)
    .setProject(projectId)
    .setKey(apiKey)

  const storage = new Storage(client)

  return {
    async create(buffer: Buffer, fileName: string) {
      const file = InputFile.fromBuffer(buffer, fileName)

      const uploadedFile = await storage.createFile({
        bucketId: APPWRITE_BUCKET_ID,
        file,
        fileId: ID.unique(),
        permissions: [
          Permission.read(Role.any()), // Public read access
        ],
      })

      return uploadedFile
    },

    getPublicUrl(fileId: string) {
      return `${endpoint}/storage/buckets/${APPWRITE_BUCKET_ID}/files/${fileId}/view?project=${projectId}`
    },

    async delete(fileId: string) {
      return storage.deleteFile({
        bucketId: APPWRITE_BUCKET_ID,
        fileId,
      })
    },
  }
}
