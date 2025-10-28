import { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Settings,
  Webhook,
  Shield,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Key,
  Link as LinkIcon,
  Copy,
  ExternalLink,
} from 'lucide-react'
import { toast } from 'sonner'
import type { Forms } from '@/server/lib/appwrite.types'

interface FormSettingsPanelProps {
  form: Forms
  onUpdate: (updates: {
    requireAuth?: boolean
    webhookUrl?: string | null
    webhookEnabled?: boolean
    recaptchaEnabled?: boolean
    passkeyEnabled?: boolean
    passkey?: string | null
  }) => void
}

export function FormSettingsPanel({ form, onUpdate }: FormSettingsPanelProps) {
  const [requireAuth, setRequireAuth] = useState(form.requireAuth)
  const [webhookUrl, setWebhookUrl] = useState(form.webhookUrl || '')
  const [webhookEnabled, setWebhookEnabled] = useState(form.webhookEnabled)
  const [recaptchaEnabled, setRecaptchaEnabled] = useState(
    form.recaptchaEnabled || false,
  )
  const [passkeyEnabled, setPasskeyEnabled] = useState(
    form.passkeyEnabled || false,
  )
  const [passkey, setPasskey] = useState(form.passkey || '')
  const [isValidUrl, setIsValidUrl] = useState(true)

  // UTM Link Generator state
  const [utmSource, setUtmSource] = useState('')
  const [utmMedium, setUtmMedium] = useState('')
  const [utmCampaign, setUtmCampaign] = useState('')
  const [utmContent, setUtmContent] = useState('')
  const [utmTerm, setUtmTerm] = useState('')
  const [generatedLink, setGeneratedLink] = useState('')

  useEffect(() => {
    setRequireAuth(form.requireAuth)
    setWebhookUrl(form.webhookUrl || '')
    setWebhookEnabled(form.webhookEnabled)
    setRecaptchaEnabled(form.recaptchaEnabled || false)
    setPasskeyEnabled(form.passkeyEnabled || false)
    setPasskey(form.passkey || '')
  }, [form])

  useEffect(() => {
    // Validate webhook URL
    if (!webhookUrl.trim()) {
      setIsValidUrl(true)
      return
    }
    try {
      const url = new URL(webhookUrl)
      setIsValidUrl(url.protocol === 'http:' || url.protocol === 'https:')
    } catch {
      setIsValidUrl(false)
    }
  }, [webhookUrl])

  const handleSaveAuth = () => {
    onUpdate({ requireAuth })
  }

  const handleSaveWebhook = () => {
    if (!isValidUrl && webhookUrl.trim()) {
      return
    }
    onUpdate({
      webhookUrl: webhookUrl.trim() || null,
      webhookEnabled,
    })
  }

  const handleToggleWebhook = (checked: boolean) => {
    setWebhookEnabled(checked)
    if (webhookUrl.trim() && isValidUrl) {
      onUpdate({
        webhookUrl: webhookUrl.trim(),
        webhookEnabled: checked,
      })
    }
  }

  const handleToggleRecaptcha = (checked: boolean) => {
    setRecaptchaEnabled(checked)
    onUpdate({ recaptchaEnabled: checked })
  }

  const handleTogglePasskey = (checked: boolean) => {
    setPasskeyEnabled(checked)
    if (!checked) {
      // If disabling, clear the passkey
      onUpdate({ passkeyEnabled: false, passkey: null })
    } else if (passkey.trim()) {
      // If enabling with a passkey, save it
      onUpdate({ passkeyEnabled: true, passkey: passkey.trim() })
    }
  }

  const handleSavePasskey = () => {
    if (!passkey.trim()) {
      toast.error('Please enter a passkey')
      return
    }
    onUpdate({
      passkeyEnabled,
      passkey: passkey.trim(),
    })
  }

  const handleGenerateUTMLink = () => {
    const baseUrl = `${window.location.origin}/form/${form.$id}`
    const params = new URLSearchParams()

    if (utmSource) params.append('utm_source', utmSource)
    if (utmMedium) params.append('utm_medium', utmMedium)
    if (utmCampaign) params.append('utm_campaign', utmCampaign)
    if (utmContent) params.append('utm_content', utmContent)
    if (utmTerm) params.append('utm_term', utmTerm)

    const link = params.toString() ? `${baseUrl}?${params.toString()}` : baseUrl

    setGeneratedLink(link)
  }

  const handleCopyUTMLink = () => {
    if (!generatedLink) {
      toast.error('Please generate a link first')
      return
    }
    navigator.clipboard.writeText(generatedLink)
    toast.success('Link copied to clipboard!')
  }

  const handleOpenUTMLink = () => {
    if (!generatedLink) {
      toast.error('Please generate a link first')
      return
    }
    window.open(generatedLink, '_blank')
  }

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-gray-100 dark:scrollbar-track-gray-800">
      <div className="max-w-4xl mx-auto p-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <Settings className="w-6 h-6 text-primary" />
            Form Settings
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Configure authentication, webhooks, passkey protection, and UTM
            tracking
          </p>
        </div>

        <div className="space-y-6">
          {/* Authentication Settings */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-primary" />
                  <CardTitle>Authentication</CardTitle>
                </div>
                <Badge variant={requireAuth ? 'default' : 'secondary'}>
                  {requireAuth ? 'Enabled' : 'Disabled'}
                </Badge>
              </div>
              <CardDescription>
                Require participants to sign in before submitting the form
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label
                    htmlFor="require-auth"
                    className="text-base font-medium"
                  >
                    Require Authentication
                  </Label>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Users must be logged in to access and submit this form
                  </p>
                </div>
                <Switch
                  id="require-auth"
                  checked={requireAuth}
                  onCheckedChange={setRequireAuth}
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button onClick={handleSaveAuth}>
                  Save Authentication Settings
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Passkey Protection */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Key className="w-5 h-5 text-primary" />
                  <CardTitle>Passkey Protection</CardTitle>
                </div>
                <Badge variant={passkeyEnabled ? 'default' : 'secondary'}>
                  {passkeyEnabled ? 'Enabled' : 'Disabled'}
                </Badge>
              </div>
              <CardDescription>
                Require a passkey to access this form
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="passkey">Passkey</Label>
                <Input
                  id="passkey"
                  type="text"
                  placeholder="Enter a passkey (e.g., SECRET2024)"
                  value={passkey}
                  onChange={(e) => setPasskey(e.target.value)}
                />
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Participants will need to enter this passkey to access the
                  form
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 pb-2 border-t border-gray-200 dark:border-gray-700">
                <div className="space-y-1">
                  <Label
                    htmlFor="passkey-enabled"
                    className="text-base font-medium"
                  >
                    Enable Passkey Protection
                  </Label>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Form will be locked until correct passkey is entered
                  </p>
                </div>
                <Switch
                  id="passkey-enabled"
                  checked={passkeyEnabled}
                  onCheckedChange={handleTogglePasskey}
                  disabled={!passkey.trim()}
                />
              </div>

              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
                <h4 className="font-medium text-amber-900 dark:text-amber-100 mb-2">
                  Important Notes
                </h4>
                <ul className="text-sm text-amber-800 dark:text-amber-200 space-y-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>Passkey is case-sensitive</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>
                      Share the passkey securely with intended participants
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>
                      Change the passkey anytime to revoke previous access
                    </span>
                  </li>
                </ul>
              </div>

              <div className="flex justify-end pt-2">
                <Button onClick={handleSavePasskey} disabled={!passkey.trim()}>
                  Save Passkey Settings
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* UTM Link Generator */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <LinkIcon className="w-5 h-5 text-primary" />
                <CardTitle>UTM Link Generator</CardTitle>
              </div>
              <CardDescription>
                Create trackable links with UTM parameters for analytics
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="utm-source">Source *</Label>
                  <Input
                    id="utm-source"
                    type="text"
                    placeholder="e.g., newsletter"
                    value={utmSource}
                    onChange={(e) => setUtmSource(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="utm-medium">Medium *</Label>
                  <Input
                    id="utm-medium"
                    type="text"
                    placeholder="e.g., email"
                    value={utmMedium}
                    onChange={(e) => setUtmMedium(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="utm-campaign">Campaign *</Label>
                  <Input
                    id="utm-campaign"
                    type="text"
                    placeholder="e.g., summer_promo"
                    value={utmCampaign}
                    onChange={(e) => setUtmCampaign(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="utm-content">Content (Optional)</Label>
                  <Input
                    id="utm-content"
                    type="text"
                    placeholder="e.g., banner_ad"
                    value={utmContent}
                    onChange={(e) => setUtmContent(e.target.value)}
                  />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="utm-term">Term (Optional)</Label>
                  <Input
                    id="utm-term"
                    type="text"
                    placeholder="e.g., running_shoes"
                    value={utmTerm}
                    onChange={(e) => setUtmTerm(e.target.value)}
                  />
                </div>
              </div>

              <Button
                onClick={handleGenerateUTMLink}
                disabled={!utmSource || !utmMedium || !utmCampaign}
                className="w-full"
              >
                Generate UTM Link
              </Button>

              {generatedLink && (
                <div className="space-y-2">
                  <Label>Generated Link</Label>
                  <div className="flex gap-2">
                    <Input
                      value={generatedLink}
                      readOnly
                      className="font-mono text-sm"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={handleCopyUTMLink}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={handleOpenUTMLink}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}

              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                  UTM Parameters Explained
                </h4>
                <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-2">
                  <li>
                    <strong>Source:</strong> Where the traffic originates (e.g.,
                    google, newsletter, facebook)
                  </li>
                  <li>
                    <strong>Medium:</strong> Marketing medium (e.g., email, cpc,
                    social)
                  </li>
                  <li>
                    <strong>Campaign:</strong> Campaign name (e.g., summer_sale,
                    product_launch)
                  </li>
                  <li>
                    <strong>Content:</strong> Differentiate similar content
                    (e.g., logo_link, text_link)
                  </li>
                  <li>
                    <strong>Term:</strong> Paid search keywords (e.g.,
                    running_shoes, blue_widgets)
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* reCAPTCHA Bot Protection */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-primary" />
                  <CardTitle>Bot Protection</CardTitle>
                </div>
                <Badge variant={recaptchaEnabled ? 'default' : 'secondary'}>
                  {recaptchaEnabled ? 'Enabled' : 'Disabled'}
                </Badge>
              </div>
              <CardDescription>
                Prevent spam and bot submissions with reCAPTCHA verification
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label
                    htmlFor="recaptcha-enabled"
                    className="text-base font-medium"
                  >
                    Enable reCAPTCHA
                  </Label>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Protect your form from spam and automated bot submissions
                  </p>
                </div>
                <Switch
                  id="recaptcha-enabled"
                  checked={recaptchaEnabled}
                  onCheckedChange={handleToggleRecaptcha}
                />
              </div>

              {/* reCAPTCHA Info */}
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <h4 className="font-medium text-green-900 dark:text-green-100 mb-2">
                  How it works
                </h4>
                <ul className="text-sm text-green-800 dark:text-green-200 space-y-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>Adds a math challenge to your form</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>Blocks automated spam and bot submissions</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>Simple verification for reliable protection</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>No configuration needed - works out of the box</span>
                  </li>
                </ul>
              </div>

              {recaptchaEnabled && (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-blue-800 dark:text-blue-200">
                      <strong>Note:</strong> The math challenge will appear at
                      the bottom of your form. Participants must solve it before
                      they can submit.
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Webhook Settings */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Webhook className="w-5 h-5 text-primary" />
                  <CardTitle>Webhook Integration</CardTitle>
                </div>
                <Badge variant={webhookEnabled ? 'default' : 'secondary'}>
                  {webhookEnabled ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <CardDescription>
                Send form submission data to external services in real-time
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Webhook URL */}
              <div className="space-y-2">
                <Label htmlFor="webhook-url">Webhook URL</Label>
                <Input
                  id="webhook-url"
                  type="url"
                  placeholder="https://hooks.slack.com/services/..."
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  className={!isValidUrl && webhookUrl ? 'border-red-500' : ''}
                />
                {!isValidUrl && webhookUrl && (
                  <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
                    <AlertCircle className="w-4 h-4" />
                    <span>
                      Please enter a valid URL (must start with http:// or
                      https://)
                    </span>
                  </div>
                )}
                {isValidUrl && webhookUrl && (
                  <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Valid webhook URL</span>
                  </div>
                )}
              </div>

              {/* Enable/Disable Toggle */}
              <div className="flex items-center justify-between pt-2 pb-2 border-t border-gray-200 dark:border-gray-700">
                <div className="space-y-1">
                  <Label
                    htmlFor="webhook-enabled"
                    className="text-base font-medium"
                  >
                    Enable Webhook
                  </Label>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Send data to your webhook URL on each form submission
                  </p>
                </div>
                <Switch
                  id="webhook-enabled"
                  checked={webhookEnabled}
                  onCheckedChange={handleToggleWebhook}
                  disabled={!webhookUrl.trim() || !isValidUrl}
                />
              </div>

              {/* Save Button */}
              <div className="flex justify-end pt-2">
                <Button
                  onClick={handleSaveWebhook}
                  disabled={!isValidUrl && webhookUrl.trim() !== ''}
                >
                  Save Webhook Settings
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Help Section */}
          <Card className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border-purple-200 dark:border-purple-800">
            <CardHeader>
              <CardTitle className="text-lg">Need Help?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="text-gray-700 dark:text-gray-300">
                <strong>Slack:</strong> Create an Incoming Webhook in your
                workspace settings, then paste the URL above.
              </p>
              <p className="text-gray-700 dark:text-gray-300">
                <strong>Discord:</strong> Go to Server Settings → Integrations →
                Webhooks, create a webhook, and copy the URL.
              </p>
              <p className="text-gray-700 dark:text-gray-300">
                <strong>Zapier:</strong> Create a new Zap with "Webhooks by
                Zapier" trigger, choose "Catch Hook", and use the provided
                webhook URL.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
