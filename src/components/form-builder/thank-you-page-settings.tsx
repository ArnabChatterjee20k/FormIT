import { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Heart, ExternalLink } from 'lucide-react'
import type { Forms } from '@/server/lib/appwrite.types'

interface ThankYouPageSettingsProps {
  form: Forms
  onUpdate: (updates: {
    thankYouMessage?: string | null
    thankYouRedirectUrl?: string | null
  }) => void
}

export function ThankYouPageSettings({
  form,
  onUpdate,
}: ThankYouPageSettingsProps) {
  const [thankYouMessage, setThankYouMessage] = useState(
    form.thankYouMessage || '',
  )
  const [thankYouRedirectUrl, setThankYouRedirectUrl] = useState(
    form.thankYouRedirectUrl || '',
  )

  useEffect(() => {
    setThankYouMessage(form.thankYouMessage || '')
    setThankYouRedirectUrl(form.thankYouRedirectUrl || '')
  }, [form])

  const handleSave = () => {
    onUpdate({
      thankYouMessage: thankYouMessage.trim() || null,
      thankYouRedirectUrl: thankYouRedirectUrl.trim() || null,
    })
  }

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-gray-100 dark:scrollbar-track-gray-800">
      <div className="max-w-4xl mx-auto p-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <Heart className="w-6 h-6 text-primary" />
            Thank You Page
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Customize the message participants see after submitting your form
          </p>
        </div>

        <div className="space-y-6">
          {/* Custom Message */}
          <Card>
            <CardHeader>
              <CardTitle>Thank You Message</CardTitle>
              <CardDescription>
                Display a custom message after form submission. Leave blank to
                use the default message.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="thank-you-message">Custom Message</Label>
                <Textarea
                  id="thank-you-message"
                  placeholder="Thank you for your submission! We'll get back to you soon."
                  value={thankYouMessage}
                  onChange={(e) => setThankYouMessage(e.target.value)}
                  rows={4}
                  maxLength={500}
                  className="resize-none"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {thankYouMessage.length}/500 characters
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Redirect URL */}
          <Card>
            <CardHeader>
              <CardTitle>Redirect After Submission</CardTitle>
              <CardDescription>
                Automatically redirect users to a custom page after 2 seconds.
                Leave blank to stay on the thank you page.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="redirect-url">Redirect URL (Optional)</Label>
                <div className="flex gap-2">
                  <Input
                    id="redirect-url"
                    type="url"
                    placeholder="https://yoursite.com/thank-you"
                    value={thankYouRedirectUrl}
                    onChange={(e) => setThankYouRedirectUrl(e.target.value)}
                  />
                  {thankYouRedirectUrl && (
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => window.open(thankYouRedirectUrl, '_blank')}
                      title="Test URL"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Must be a valid URL starting with http:// or https://
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Preview */}
          <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg">Preview</CardTitle>
              <CardDescription>
                This is how your thank you page will appear to participants
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-white dark:bg-gray-800 rounded-lg p-8 shadow-sm text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 mb-4">
                  <svg
                    className="w-8 h-8 text-green-600 dark:text-green-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-3">
                  Thank You!
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                  {thankYouMessage.trim() ||
                    'Your response has been submitted successfully.'}
                </p>
                {thankYouRedirectUrl && (
                  <p className="text-sm text-primary mb-4">
                    Redirecting you in 2 seconds...
                  </p>
                )}
                <Button variant="outline">Back to Home</Button>
              </div>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button onClick={handleSave} size="lg">
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
