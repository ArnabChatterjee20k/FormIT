import { useState, useEffect, useMemo } from 'react'
import {
  createFileRoute,
  Link,
  useRouter,
  useSearch,
} from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { InteractiveField } from '@/components/form-submission/interactive-field'
import {
  getPublicFormFn,
  submitFormFn,
  generateCaptchaFn,
  verifyCaptchaFn,
} from '@/server/functions/submissions'
import { toast } from 'sonner'
import {
  CheckCircle,
  Loader2,
  Lock,
  ShieldCheck,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Key,
} from 'lucide-react'

export const Route = createFileRoute('/_public/form/$formId')({
  component: PublicFormPage,
})

function PublicFormPage() {
  const { formId } = Route.useParams()
  const searchParams = useSearch({ from: '/_public/form/$formId' })
  const { currentUser } = useAuth()
  const router = useRouter()

  const getPublicForm = useServerFn(getPublicFormFn)
  const submitForm = useServerFn(submitFormFn)
  const generateCaptcha = useServerFn(generateCaptchaFn)
  const verifyCaptcha = useServerFn(verifyCaptchaFn)

  const [formData, setFormData] = useState<Record<string, any>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [thankYouMessage, setThankYouMessage] = useState<string | null>(null)
  const [thankYouRedirectUrl, setThankYouRedirectUrl] = useState<string | null>(
    null,
  )

  // Passkey state
  const [passkeyInput, setPasskeyInput] = useState('')
  const [passkeyVerified, setPasskeyVerified] = useState(false)
  const [passkeyError, setPasskeyError] = useState('')

  // UTM parameters state (captured from URL)
  const [utmParams, setUtmParams] = useState({
    utmSource: null as string | null,
    utmMedium: null as string | null,
    utmCampaign: null as string | null,
    utmContent: null as string | null,
    utmTerm: null as string | null,
  })

  // Multi-step form state
  const [currentStep, setCurrentStep] = useState(0)

  // CAPTCHA state
  const [captchaQuestion, setCaptchaQuestion] = useState<string>('')
  const [captchaToken, setCaptchaToken] = useState<string>('')
  const [captchaAnswer, setCaptchaAnswer] = useState<string>('')
  const [captchaVerified, setCaptchaVerified] = useState(false)
  const [captchaError, setCaptchaError] = useState<string>('')
  const [captchaLoading, setCaptchaLoading] = useState(false)

  // Load form and fields
  const { data, isLoading, error } = useQuery({
    queryKey: ['publicForm', formId],
    queryFn: async () => getPublicForm({ data: { formId } }),
    retry: false,
  })

  // Capture UTM parameters from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setUtmParams({
      utmSource: params.get('utm_source'),
      utmMedium: params.get('utm_medium'),
      utmCampaign: params.get('utm_campaign'),
      utmContent: params.get('utm_content'),
      utmTerm: params.get('utm_term'),
    })
  }, [])

  // Split fields into steps based on dividers
  const steps = useMemo(() => {
    if (!data?.fields) return []

    const fieldGroups: any[][] = []
    let currentGroup: any[] = []

    data.fields.forEach((field) => {
      if (field.fieldType === 'divider') {
        // When we hit a divider, push current group and start new one
        if (currentGroup.length > 0) {
          fieldGroups.push(currentGroup)
          currentGroup = []
        }
      } else {
        // Add field to current group
        currentGroup.push(field)
      }
    })

    // Don't forget the last group
    if (currentGroup.length > 0) {
      fieldGroups.push(currentGroup)
    }

    // If no dividers found, treat all fields as one step
    return fieldGroups.length > 0 ? fieldGroups : [data.fields]
  }, [data?.fields])

  const totalSteps = steps.length
  const currentStepFields = steps[currentStep] || []

  // Load CAPTCHA when form loads and reCAPTCHA is enabled
  useEffect(() => {
    if (data?.form.recaptchaEnabled && !captchaQuestion && passkeyVerified) {
      loadCaptcha()
    }
  }, [data, passkeyVerified])

  const loadCaptcha = async () => {
    try {
      setCaptchaLoading(true)
      const captcha = await generateCaptcha()
      setCaptchaQuestion(captcha.question)
      setCaptchaToken(captcha.token)
      setCaptchaAnswer('')
      setCaptchaVerified(false)
      setCaptchaError('')
    } catch (error) {
      console.error('Failed to load CAPTCHA:', error)
      toast.error('Failed to load CAPTCHA. Please refresh the page.')
    } finally {
      setCaptchaLoading(false)
    }
  }

  const handleVerifyCaptcha = async () => {
    if (!captchaAnswer.trim()) {
      setCaptchaError('Please enter an answer')
      return
    }

    try {
      setCaptchaLoading(true)
      const result = await verifyCaptcha({
        data: {
          token: captchaToken,
          answer: captchaAnswer,
        },
      })

      if (result.success) {
        setCaptchaVerified(true)
        setCaptchaError('')
        toast.success('CAPTCHA verified successfully!')
      } else {
        setCaptchaVerified(false)
        setCaptchaError(result.message || 'Incorrect answer')
        // Load new CAPTCHA after failed attempt
        setTimeout(() => loadCaptcha(), 1500)
      }
    } catch (error: any) {
      setCaptchaVerified(false)
      setCaptchaError(error.message || 'Verification failed')
      // Load new CAPTCHA after error
      setTimeout(() => loadCaptcha(), 1500)
    } finally {
      setCaptchaLoading(false)
    }
  }

  const handleVerifyPasskey = () => {
    if (!passkeyInput.trim()) {
      setPasskeyError('Please enter a passkey')
      return
    }

    // Check if passkey matches (case-sensitive)
    if (passkeyInput === data?.form.passkey) {
      setPasskeyVerified(true)
      setPasskeyError('')
      toast.success('Passkey verified!')
    } else {
      setPasskeyError('Incorrect passkey. Please try again.')
      setPasskeyInput('')
    }
  }

  const submitMutation = useMutation({
    mutationFn: async () => {
      return await submitForm({
        data: {
          formId,
          submissionData: formData,
          participantEmail: currentUser?.email,
          ...utmParams, // Include UTM parameters in submission
        },
      })
    },
    onSuccess: (result) => {
      setIsSubmitted(true)
      setThankYouMessage(result.thankYouMessage)
      setThankYouRedirectUrl(result.thankYouRedirectUrl)
      toast.success('Form submitted successfully!')

      // Redirect to custom thank you URL if provided
      if (result.thankYouRedirectUrl) {
        setTimeout(() => {
          window.location.href = result.thankYouRedirectUrl
        }, 2000) // Wait 2 seconds before redirecting
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to submit form')
    },
  })

  const handleFieldChange = (fieldId: string, value: any) => {
    setFormData((prev) => ({ ...prev, [fieldId]: value }))
    // Clear error for this field
    setErrors((prev) => {
      const newErrors = { ...prev }
      delete newErrors[fieldId]
      return newErrors
    })
  }

  const validateCurrentStep = (): boolean => {
    const newErrors: Record<string, string> = {}

    currentStepFields.forEach((field) => {
      if (
        field.required &&
        field.fieldType !== 'divider' &&
        field.fieldType !== 'section-header'
      ) {
        const value = formData[field.$id]
        if (!value || (Array.isArray(value) && value.length === 0)) {
          newErrors[field.$id] = 'This field is required'
        }
      }
    })

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (!validateCurrentStep()) {
      toast.error('Please fill in all required fields in this step')
      return
    }

    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1)
      // Scroll to top of form
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
      // Scroll to top of form
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // IMPORTANT: Prevent form submission if not on the last step
    // This prevents accidental submission when pressing "Enter" on intermediate steps
    const isLastStep = currentStep === totalSteps - 1
    if (!isLastStep) {
      // If not on last step, just validate and move to next step
      handleNext()
      return
    }

    // Check reCAPTCHA if enabled
    if (data?.form.recaptchaEnabled && !captchaVerified) {
      setCaptchaError('Please complete the CAPTCHA verification')
      toast.error('Please verify the CAPTCHA before submitting')
      return
    }

    if (!validateCurrentStep()) {
      toast.error('Please fill in all required fields')
      return
    }

    submitMutation.mutate()
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4"></div>
          <p className="text-gray-500">Loading form...</p>
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center p-4">
        <Card className="p-8 text-center max-w-md">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Form Not Found
          </h2>
          <p className="text-gray-600 mb-6">
            The form you are looking for does not exist or has been removed.
          </p>
          <Link to="/">
            <Button>Back to Home</Button>
          </Link>
        </Card>
      </div>
    )
  }

  // Check if passkey is required but not verified yet
  if (data.form.passkeyEnabled && !passkeyVerified) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center p-4">
        <Card className="p-8 max-w-md w-full">
          <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Key className="w-8 h-8 text-amber-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4 text-center">
            Passkey Required
          </h2>
          <p className="text-gray-600 mb-6 text-center">
            This form is protected. Please enter the passkey to access it.
          </p>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="passkey-input">Enter Passkey</Label>
              <Input
                id="passkey-input"
                type="text"
                placeholder="Enter passkey..."
                value={passkeyInput}
                onChange={(e) => {
                  setPasskeyInput(e.target.value)
                  setPasskeyError('')
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleVerifyPasskey()
                  }
                }}
                className={passkeyError ? 'border-red-500' : ''}
              />
              {passkeyError && (
                <p className="text-sm text-red-600">{passkeyError}</p>
              )}
            </div>

            <Button
              onClick={handleVerifyPasskey}
              className="w-full"
              disabled={!passkeyInput.trim()}
            >
              <Key className="w-4 h-4 mr-2" />
              Verify Passkey
            </Button>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <p className="text-sm text-amber-800">
                <strong>Note:</strong> The passkey is case-sensitive. If you do
                not have the passkey, please contact the form owner.
              </p>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  // Check if authentication is required but user is not logged in
  if (data.form.requireAuth && !currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center p-4">
        <Card className="p-8 text-center max-w-md">
          <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-purple-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Authentication Required
          </h2>
          <p className="text-gray-600 mb-6">
            You must be signed in to access this form.
          </p>
          <div className="flex gap-3 justify-center">
            <Link to="/sign-in" search={{ redirect: `/form/${formId}` }}>
              <Button>Sign In</Button>
            </Link>
            <Link to="/sign-up" search={{ redirect: `/form/${formId}` }}>
              <Button variant="outline">Sign Up</Button>
            </Link>
          </div>
        </Card>
      </div>
    )
  }

  // Show success message after submission
  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center p-4">
        <Card className="p-8 text-center max-w-md">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Thank You!</h2>
          <p className="text-gray-600 mb-6">
            {thankYouMessage ||
              'Your response has been submitted successfully.'}
          </p>
          {thankYouRedirectUrl && (
            <p className="text-sm text-gray-500 mb-4">
              Redirecting you in 2 seconds...
            </p>
          )}
          {!thankYouRedirectUrl && (
            <Link to="/">
              <Button>Back to Home</Button>
            </Link>
          )}
        </Card>
      </div>
    )
  }

  const isLastStep = currentStep === totalSteps - 1
  const isFirstStep = currentStep === 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <Card className="p-8 md:p-12">
          {/* Form Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {data.form.title}
            </h1>
            {data.form.description && (
              <p className="text-gray-600">{data.form.description}</p>
            )}
          </div>

          {/* Progress Indicator */}
          {totalSteps > 1 && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">
                  Step {currentStep + 1} of {totalSteps}
                </span>
                <span className="text-sm text-gray-500">
                  {Math.round(((currentStep + 1) / totalSteps) * 100)}% Complete
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{
                    width: `${((currentStep + 1) / totalSteps) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}

          {/* Form Fields */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Render current step fields */}
            {currentStepFields.map((field) => (
              <InteractiveField
                key={field.$id}
                field={field}
                value={formData[field.$id]}
                onChange={(value) => handleFieldChange(field.$id, value)}
                error={errors[field.$id]}
              />
            ))}

            {/* reCAPTCHA Math Challenge (only on last step) */}
            {data.form.recaptchaEnabled && isLastStep && (
              <div
                className={`p-6 rounded-lg border-2 ${
                  captchaError
                    ? 'border-red-300 bg-red-50 dark:bg-red-900/20'
                    : captchaVerified
                      ? 'border-green-300 bg-green-50 dark:bg-green-900/20'
                      : 'border-gray-200 bg-gray-50 dark:bg-gray-800'
                }`}
              >
                <div className="flex items-center gap-2 mb-4">
                  <ShieldCheck className="w-6 h-6 text-primary" />
                  <h3 className="font-semibold text-lg">
                    Verify You are Human
                  </h3>
                </div>

                {captchaVerified ? (
                  <div className="flex items-center gap-2 text-green-700 dark:text-green-300">
                    <CheckCircle className="w-5 h-5" />
                    <span className="font-medium">
                      Verification successful!
                    </span>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* CAPTCHA Question */}
                    <div className="bg-white dark:bg-gray-900 border-2 border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center">
                      {captchaLoading ? (
                        <Loader2 className="w-6 h-6 animate-spin mx-auto text-gray-400" />
                      ) : (
                        <div className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-wider">
                          {captchaQuestion} = ?
                        </div>
                      )}
                    </div>

                    {/* Answer Input */}
                    <div className="space-y-2">
                      <Label htmlFor="captcha-answer">Enter the answer:</Label>
                      <div className="flex gap-2">
                        <Input
                          id="captcha-answer"
                          type="number"
                          value={captchaAnswer}
                          onChange={(e) => {
                            setCaptchaAnswer(e.target.value)
                            setCaptchaError('')
                          }}
                          placeholder="Type your answer..."
                          className={captchaError ? 'border-red-500' : ''}
                          disabled={captchaLoading}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={loadCaptcha}
                          disabled={captchaLoading}
                          title="Get a new challenge"
                        >
                          <RefreshCw
                            className={`w-4 h-4 ${captchaLoading ? 'animate-spin' : ''}`}
                          />
                        </Button>
                      </div>
                    </div>

                    {/* Verify Button */}
                    <Button
                      type="button"
                      onClick={handleVerifyCaptcha}
                      disabled={captchaLoading || !captchaAnswer.trim()}
                      className="w-full"
                    >
                      {captchaLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Verifying...
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4 mr-2" />
                          Verify
                        </>
                      )}
                    </Button>

                    {/* Error Message */}
                    {captchaError && (
                      <p className="text-sm text-red-600 dark:text-red-400 font-medium">
                        {captchaError}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between pt-4 gap-4">
              {/* Previous Button */}
              {totalSteps > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={isFirstStep}
                  className="flex items-center gap-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </Button>
              )}

              <div className="flex-1" />

              {/* Next or Submit Button */}
              {!isLastStep ? (
                <Button
                  type="button"
                  onClick={handleNext}
                  className="flex items-center gap-2"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={
                    submitMutation.isPending ||
                    (data.form.recaptchaEnabled && !captchaVerified)
                  }
                  className="flex items-center gap-2"
                >
                  {submitMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    'Submit'
                  )}
                </Button>
              )}
            </div>
          </form>
        </Card>

        {/* Footer */}
        <div className="text-center mt-6 text-sm text-gray-500">
          <p>
            Powered by{' '}
            <Link to="/" className="text-primary hover:underline">
              Form Builder
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
