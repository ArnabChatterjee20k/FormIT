import { createServerFn } from '@tanstack/react-start'
import z from 'zod'
import { redirect } from '@tanstack/react-router'
import { createAdminClient, createSessionClient } from '../lib/appwrite'
import { AppwriteException, ID } from 'node-appwrite'
import {
  deleteCookie,
  getCookie,
  setCookie,
  setResponseStatus,
} from '@tanstack/react-start/server'

export const getAppwriteSessionFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = getCookie(`appwrite-session-secret`)

    if (!session) {
      return null
    }

    return session
  },
)

export const setAppwriteSessionCookiesFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ id: z.string(), secret: z.string() }))
  .handler(async ({ data }) => {
    const { id, secret } = data
    setCookie(`appwrite-session-secret`, secret, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
    })

    setCookie(`appwrite-session-id`, id, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
    })
  })

const signUpInSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  redirect: z.string().optional(),
})

export const signUpFn = createServerFn({ method: 'POST' })
  .inputValidator(signUpInSchema)
  .handler(async ({ data }) => {
    const { email, password, redirect: redirectUrl } = data
    const { account } = createAdminClient()

    try {
      await account.create({ userId: ID.unique(), email, password })
      const session = await account.createEmailPasswordSession({
        email,
        password,
      })

      // Set cookies directly instead of calling another server function
      setCookie(`appwrite-session-secret`, session.secret, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
      })

      setCookie(`appwrite-session-id`, session.$id, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
      })

      // Return success with redirect URL instead of throwing redirect
      return {
        success: true,
        redirectUrl: redirectUrl || '/dashboard',
      }
    } catch (_error) {
      const error = _error as AppwriteException
      setResponseStatus(error.code || 500)

      // Provide user-friendly error messages
      let errorMessage = error.message || 'An error occurred during sign up'

      if (error.code === 409) {
        errorMessage = 'An account with this email already exists'
      } else if (error.code === 400) {
        errorMessage = 'Invalid email or password format'
      }

      throw new Error(errorMessage)
    }
  })

export const signInFn = createServerFn({ method: 'POST' })
  .inputValidator(signUpInSchema)
  .handler(async ({ data }) => {
    const { email, password, redirect: redirectUrl } = data

    try {
      const { account } = createAdminClient()
      const session = await account.createEmailPasswordSession({
        email,
        password,
      })

      // Set cookies directly instead of calling another server function
      setCookie(`appwrite-session-secret`, session.secret, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
      })

      setCookie(`appwrite-session-id`, session.$id, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
      })

      // Return success with redirect URL instead of throwing redirect
      return {
        success: true,
        redirectUrl: redirectUrl || '/dashboard',
      }
    } catch (_error) {
      const error = _error as AppwriteException
      setResponseStatus(error.code || 500)

      // Provide user-friendly error messages
      let errorMessage = error.message || 'An error occurred during sign in'

      if (error.code === 401) {
        errorMessage = 'Invalid email or password'
      } else if (error.code === 400) {
        errorMessage = 'Invalid email or password format'
      }

      throw new Error(errorMessage)
    }
  })

export const signOutFn = createServerFn({ method: 'POST' }).handler(
  async () => {
    deleteCookie(`appwrite-session-secret`)
    deleteCookie(`appwrite-session-id`)
    throw redirect({ to: '/' })
  },
)

export const authMiddleware = createServerFn({ method: 'GET' }).handler(
  async () => {
    const currentUser = await getCurrentUser()

    return {
      currentUser,
    }
  },
)

export const getCurrentUser = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await getAppwriteSessionFn()

    if (!session) {
      return null
    } else {
      try {
        const client = await createSessionClient(session)
        const currentUser = await client.account.get()
        return currentUser
      } catch (error) {
        // If session is invalid, clear cookies
        deleteCookie(`appwrite-session-secret`)
        deleteCookie(`appwrite-session-id`)
        return null
      }
    }
  },
)
