// Template field definitions for pre-built form templates

export interface TemplateField {
  fieldType: string
  label: string
  placeholder: string | null
  required: boolean
  options: string[] | null
  order: number
}

export interface TemplateDefinition {
  id: string
  name: string
  description: string
  category: string
  icon: string
  fields: TemplateField[]
}

// 1. Feedback Form Template
export const feedbackFormTemplate: TemplateDefinition = {
  id: 'feedback-form',
  name: 'Feedback Form',
  description:
    'Collect customer feedback with ratings, comments, and contact information.',
  category: 'Customer Experience',
  icon: 'message-square',
  fields: [
    {
      fieldType: 'short-text',
      label: 'Your Name',
      placeholder: 'Enter your full name',
      required: true,
      options: null,
      order: 0,
    },
    {
      fieldType: 'email',
      label: 'Email Address',
      placeholder: 'your.email@example.com',
      required: true,
      options: null,
      order: 1,
    },
    {
      fieldType: 'rating',
      label: 'Overall Satisfaction',
      placeholder: null,
      required: true,
      options: null,
      order: 2,
    },
    {
      fieldType: 'select',
      label: 'How did you hear about us?',
      placeholder: 'Select an option',
      required: false,
      options: [
        'Search Engine',
        'Social Media',
        'Friend or Colleague',
        'Advertisement',
        'Other',
      ],
      order: 3,
    },
    {
      fieldType: 'long-text',
      label: 'What did you like most?',
      placeholder: 'Share what you enjoyed about your experience...',
      required: false,
      options: null,
      order: 4,
    },
    {
      fieldType: 'long-text',
      label: 'What could we improve?',
      placeholder: 'Let us know how we can serve you better...',
      required: false,
      options: null,
      order: 5,
    },
  ],
}

// 2. Job Application Form Template
export const jobApplicationTemplate: TemplateDefinition = {
  id: 'job-application',
  name: 'Job Application Form',
  description:
    'Accept applications with fields for experience, education, and cover letters.',
  category: 'HR & Recruitment',
  icon: 'briefcase',
  fields: [
    {
      fieldType: 'section-header',
      label: 'Personal Information',
      placeholder: 'Tell us about yourself',
      required: false,
      options: null,
      order: 0,
    },
    {
      fieldType: 'short-text',
      label: 'Full Name',
      placeholder: 'Enter your full legal name',
      required: true,
      options: null,
      order: 1,
    },
    {
      fieldType: 'email',
      label: 'Email Address',
      placeholder: 'your.email@example.com',
      required: true,
      options: null,
      order: 2,
    },
    {
      fieldType: 'short-text',
      label: 'Phone Number',
      placeholder: '+1 (555) 123-4567',
      required: true,
      options: null,
      order: 3,
    },
    {
      fieldType: 'url',
      label: 'LinkedIn Profile',
      placeholder: 'https://linkedin.com/in/yourprofile',
      required: false,
      options: null,
      order: 4,
    },
    {
      fieldType: 'divider',
      label: 'Section Divider',
      placeholder: null,
      required: false,
      options: null,
      order: 5,
    },
    {
      fieldType: 'section-header',
      label: 'Position Details',
      placeholder: "About the role you're applying for",
      required: false,
      options: null,
      order: 6,
    },
    {
      fieldType: 'select',
      label: 'Position Applied For',
      placeholder: 'Select a position',
      required: true,
      options: [
        'Software Engineer',
        'Product Manager',
        'Designer',
        'Marketing Manager',
        'Sales Representative',
        'Other',
      ],
      order: 7,
    },
    {
      fieldType: 'date',
      label: 'Available Start Date',
      placeholder: 'When can you start?',
      required: true,
      options: null,
      order: 8,
    },
    {
      fieldType: 'divider',
      label: 'Section Divider',
      placeholder: null,
      required: false,
      options: null,
      order: 9,
    },
    {
      fieldType: 'section-header',
      label: 'Experience & Education',
      placeholder: 'Your background',
      required: false,
      options: null,
      order: 10,
    },
    {
      fieldType: 'long-text',
      label: 'Work Experience',
      placeholder:
        'Describe your relevant work experience, including job titles, companies, and dates...',
      required: true,
      options: null,
      order: 11,
    },
    {
      fieldType: 'long-text',
      label: 'Education',
      placeholder:
        'List your educational background, including degrees, institutions, and graduation dates...',
      required: true,
      options: null,
      order: 12,
    },
    {
      fieldType: 'long-text',
      label: 'Cover Letter',
      placeholder:
        "Tell us why you're interested in this position and what makes you a great fit...",
      required: true,
      options: null,
      order: 13,
    },
    {
      fieldType: 'file',
      label: 'Upload Resume (PDF)',
      placeholder: null,
      required: true,
      options: null,
      order: 14,
    },
    {
      fieldType: 'checkbox',
      label: 'Certifications',
      placeholder: null,
      required: false,
      options: [
        'I agree to the terms and conditions',
        'I authorize background checks',
        'I confirm all information is accurate',
      ],
      order: 15,
    },
  ],
}

// 3. Event Registration Form Template
export const eventRegistrationTemplate: TemplateDefinition = {
  id: 'event-registration',
  name: 'Event Registration Form',
  description:
    'Register attendees for events, workshops, or conferences with dietary and accommodation preferences.',
  category: 'Events',
  icon: 'calendar',
  fields: [
    {
      fieldType: 'section-header',
      label: 'Attendee Information',
      placeholder: 'Your details',
      required: false,
      options: null,
      order: 0,
    },
    {
      fieldType: 'short-text',
      label: 'Full Name',
      placeholder: 'Enter your full name',
      required: true,
      options: null,
      order: 1,
    },
    {
      fieldType: 'email',
      label: 'Email Address',
      placeholder: 'your.email@example.com',
      required: true,
      options: null,
      order: 2,
    },
    {
      fieldType: 'short-text',
      label: 'Phone Number',
      placeholder: '+1 (555) 123-4567',
      required: true,
      options: null,
      order: 3,
    },
    {
      fieldType: 'short-text',
      label: 'Company/Organization',
      placeholder: 'Your company name',
      required: false,
      options: null,
      order: 4,
    },
    {
      fieldType: 'divider',
      label: 'Section Divider',
      placeholder: null,
      required: false,
      options: null,
      order: 5,
    },
    {
      fieldType: 'section-header',
      label: 'Event Preferences',
      placeholder: 'Tell us your preferences',
      required: false,
      options: null,
      order: 6,
    },
    {
      fieldType: 'select',
      label: 'Ticket Type',
      placeholder: 'Select ticket type',
      required: true,
      options: [
        'General Admission',
        'VIP Pass',
        'Student Discount',
        'Group Registration (5+)',
      ],
      order: 7,
    },
    {
      fieldType: 'checkbox',
      label: 'Sessions Interested In',
      placeholder: null,
      required: false,
      options: [
        'Keynote Speech',
        'Workshop A: Marketing Strategies',
        'Workshop B: Product Development',
        'Networking Session',
      ],
      order: 8,
    },
    {
      fieldType: 'radio',
      label: 'Dietary Restrictions',
      placeholder: null,
      required: true,
      options: ['None', 'Vegetarian', 'Vegan', 'Gluten-Free', 'Other'],
      order: 9,
    },
    {
      fieldType: 'long-text',
      label: 'Special Accommodations',
      placeholder: 'Any special needs or requests?',
      required: false,
      options: null,
      order: 10,
    },
  ],
}

// 4. Survey Form Template
export const surveyFormTemplate: TemplateDefinition = {
  id: 'survey-form',
  name: 'Survey Form',
  description:
    'Gather insights with multiple question types, rating scales, and demographics.',
  category: 'Research',
  icon: 'bar-chart',
  fields: [
    {
      fieldType: 'section-header',
      label: 'About You',
      placeholder: 'Please tell us a bit about yourself',
      required: false,
      options: null,
      order: 0,
    },
    {
      fieldType: 'short-text',
      label: 'Full Name',
      placeholder: 'Enter your name',
      required: true,
      options: null,
      order: 1,
    },
    {
      fieldType: 'number',
      label: 'Age',
      placeholder: 'Enter your age',
      required: false,
      options: null,
      order: 2,
    },
    {
      fieldType: 'radio',
      label: 'Gender',
      placeholder: null,
      required: false,
      options: ['Male', 'Female', 'Non-binary', 'Prefer not to say'],
      order: 3,
    },
    {
      fieldType: 'divider',
      label: 'Section Divider',
      placeholder: null,
      required: false,
      options: null,
      order: 4,
    },
    {
      fieldType: 'section-header',
      label: 'Your Opinions',
      placeholder: 'We value your feedback',
      required: false,
      options: null,
      order: 5,
    },
    {
      fieldType: 'slider',
      label: 'How likely are you to recommend us? (0-100)',
      placeholder: null,
      required: true,
      options: null,
      order: 6,
    },
    {
      fieldType: 'checkbox',
      label: 'Which features do you use most?',
      placeholder: null,
      required: false,
      options: ['Feature A', 'Feature B', 'Feature C', 'Feature D'],
      order: 7,
    },
    {
      fieldType: 'matrix',
      label: 'Rate each aspect',
      placeholder: '["Poor", "Fair", "Good", "Excellent"]',
      required: true,
      options: ['Quality', 'Value', 'Service', 'Overall Experience'],
      order: 8,
    },
    {
      fieldType: 'long-text',
      label: 'Additional Comments',
      placeholder: 'Share any additional thoughts...',
      required: false,
      options: null,
      order: 9,
    },
  ],
}

// 5. Quiz / Assessment Form Template
export const quizAssessmentTemplate: TemplateDefinition = {
  id: 'quiz-assessment',
  name: 'Quiz / Assessment Form',
  description:
    'Create quizzes and assessments with multiple-choice, true/false, and open-ended questions.',
  category: 'Education',
  icon: 'graduation-cap',
  fields: [
    {
      fieldType: 'section-header',
      label: 'Student Information',
      placeholder: 'Your details',
      required: false,
      options: null,
      order: 0,
    },
    {
      fieldType: 'short-text',
      label: 'Full Name',
      placeholder: 'Enter your name',
      required: true,
      options: null,
      order: 1,
    },
    {
      fieldType: 'email',
      label: 'Email Address',
      placeholder: 'your.email@example.com',
      required: true,
      options: null,
      order: 2,
    },
    {
      fieldType: 'divider',
      label: 'Section Divider',
      placeholder: null,
      required: false,
      options: null,
      order: 3,
    },
    {
      fieldType: 'section-header',
      label: 'Assessment Questions',
      placeholder: 'Answer all questions',
      required: false,
      options: null,
      order: 4,
    },
    {
      fieldType: 'radio',
      label: 'Question 1: What is the capital of France?',
      placeholder: null,
      required: true,
      options: ['London', 'Berlin', 'Paris', 'Madrid'],
      order: 5,
    },
    {
      fieldType: 'radio',
      label: 'Question 2: HTML stands for?',
      placeholder: null,
      required: true,
      options: [
        'Hyper Text Markup Language',
        'High Tech Modern Language',
        'Home Tool Markup Language',
        'Hyperlinks and Text Markup Language',
      ],
      order: 6,
    },
    {
      fieldType: 'checkbox',
      label:
        'Question 3: Which of these are programming languages? (Select all)',
      placeholder: null,
      required: true,
      options: ['Python', 'HTML', 'JavaScript', 'CSS', 'Java'],
      order: 7,
    },
    {
      fieldType: 'radio',
      label: 'Question 4: True or False - The Earth is flat.',
      placeholder: null,
      required: true,
      options: ['True', 'False'],
      order: 8,
    },
    {
      fieldType: 'long-text',
      label: 'Question 5: Explain the concept of climate change.',
      placeholder: 'Write your answer here...',
      required: true,
      options: null,
      order: 9,
    },
  ],
}

// 6. Contact Us Form Template
export const contactUsTemplate: TemplateDefinition = {
  id: 'contact-us',
  name: 'Contact Us Form',
  description:
    'Simple contact form for inquiries, support requests, and general communication.',
  category: 'General',
  icon: 'mail',
  fields: [
    {
      fieldType: 'short-text',
      label: 'Your Name',
      placeholder: 'Enter your full name',
      required: true,
      options: null,
      order: 0,
    },
    {
      fieldType: 'email',
      label: 'Email Address',
      placeholder: 'your.email@example.com',
      required: true,
      options: null,
      order: 1,
    },
    {
      fieldType: 'short-text',
      label: 'Phone Number (Optional)',
      placeholder: '+1 (555) 123-4567',
      required: false,
      options: null,
      order: 2,
    },
    {
      fieldType: 'select',
      label: 'Subject',
      placeholder: 'Select a subject',
      required: true,
      options: [
        'General Inquiry',
        'Technical Support',
        'Sales Question',
        'Feedback',
        'Other',
      ],
      order: 3,
    },
    {
      fieldType: 'long-text',
      label: 'Message',
      placeholder: 'How can we help you?',
      required: true,
      options: null,
      order: 4,
    },
  ],
}

// 7. Product Feedback Form Template
export const productFeedbackTemplate: TemplateDefinition = {
  id: 'product-feedback',
  name: 'Product Feedback Form',
  description:
    'Collect detailed product feedback with feature ratings, bug reports, and improvement suggestions.',
  category: 'Product Management',
  icon: 'package',
  fields: [
    {
      fieldType: 'section-header',
      label: 'User Information',
      placeholder: 'Tell us about yourself',
      required: false,
      options: null,
      order: 0,
    },
    {
      fieldType: 'short-text',
      label: 'Your Name',
      placeholder: 'Enter your name',
      required: true,
      options: null,
      order: 1,
    },
    {
      fieldType: 'email',
      label: 'Email Address',
      placeholder: 'your.email@example.com',
      required: true,
      options: null,
      order: 2,
    },
    {
      fieldType: 'divider',
      label: 'Section Divider',
      placeholder: null,
      required: false,
      options: null,
      order: 3,
    },
    {
      fieldType: 'section-header',
      label: 'Product Feedback',
      placeholder: 'Share your experience',
      required: false,
      options: null,
      order: 4,
    },
    {
      fieldType: 'rating',
      label: 'Overall Product Rating',
      placeholder: null,
      required: true,
      options: null,
      order: 5,
    },
    {
      fieldType: 'checkbox',
      label: 'Which features do you use regularly?',
      placeholder: null,
      required: false,
      options: [
        'Dashboard',
        'Reports',
        'Analytics',
        'Integrations',
        'Mobile App',
      ],
      order: 6,
    },
    {
      fieldType: 'matrix',
      label: 'Rate each feature',
      placeholder: '["Poor", "Fair", "Good", "Excellent"]',
      required: true,
      options: ['Ease of Use', 'Performance', 'Design', 'Reliability'],
      order: 7,
    },
    {
      fieldType: 'long-text',
      label: 'What features would you like to see added?',
      placeholder: 'Describe any missing features...',
      required: false,
      options: null,
      order: 8,
    },
    {
      fieldType: 'long-text',
      label: 'Have you encountered any bugs or issues?',
      placeholder: 'Please describe any problems...',
      required: false,
      options: null,
      order: 9,
    },
  ],
}

// 8. Appointment Booking Form Template
export const appointmentBookingTemplate: TemplateDefinition = {
  id: 'appointment-booking',
  name: 'Appointment Booking Form',
  description:
    'Schedule appointments with date/time selection, service type, and contact details.',
  category: 'Scheduling',
  icon: 'clock',
  fields: [
    {
      fieldType: 'section-header',
      label: 'Your Information',
      placeholder: 'Contact details',
      required: false,
      options: null,
      order: 0,
    },
    {
      fieldType: 'short-text',
      label: 'Full Name',
      placeholder: 'Enter your full name',
      required: true,
      options: null,
      order: 1,
    },
    {
      fieldType: 'email',
      label: 'Email Address',
      placeholder: 'your.email@example.com',
      required: true,
      options: null,
      order: 2,
    },
    {
      fieldType: 'short-text',
      label: 'Phone Number',
      placeholder: '+1 (555) 123-4567',
      required: true,
      options: null,
      order: 3,
    },
    {
      fieldType: 'divider',
      label: 'Section Divider',
      placeholder: null,
      required: false,
      options: null,
      order: 4,
    },
    {
      fieldType: 'section-header',
      label: 'Appointment Details',
      placeholder: 'Choose your service',
      required: false,
      options: null,
      order: 5,
    },
    {
      fieldType: 'select',
      label: 'Service Type',
      placeholder: 'Select a service',
      required: true,
      options: [
        'Consultation',
        'Follow-up Appointment',
        'Initial Assessment',
        'Routine Check-up',
        'Other',
      ],
      order: 6,
    },
    {
      fieldType: 'date',
      label: 'Preferred Date',
      placeholder: 'Select a date',
      required: true,
      options: null,
      order: 7,
    },
    {
      fieldType: 'radio',
      label: 'Preferred Time Slot',
      placeholder: null,
      required: true,
      options: [
        'Morning (9:00 AM - 12:00 PM)',
        'Afternoon (12:00 PM - 3:00 PM)',
        'Evening (3:00 PM - 6:00 PM)',
      ],
      order: 8,
    },
    {
      fieldType: 'long-text',
      label: 'Reason for Appointment / Additional Notes',
      placeholder: 'Tell us why you need this appointment...',
      required: false,
      options: null,
      order: 9,
    },
  ],
}

// Export all templates
export const allTemplates: TemplateDefinition[] = [
  feedbackFormTemplate,
  jobApplicationTemplate,
  eventRegistrationTemplate,
  surveyFormTemplate,
  quizAssessmentTemplate,
  contactUsTemplate,
  productFeedbackTemplate,
  appointmentBookingTemplate,
]

// Helper function to get template by ID
export function getTemplateById(id: string): TemplateDefinition | undefined {
  return allTemplates.find((template) => template.id === id)
}
