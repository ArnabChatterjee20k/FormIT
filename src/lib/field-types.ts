import {
  Type,
  AlignLeft,
  CheckSquare,
  ChevronDown,
  Circle,
  Calendar,
  Hash,
  Upload,
  Star,
  Mail,
  Minus,
  Sliders,
  PenTool,
  Image,
  Heading2,
  Table,
  ToggleLeft,
  Link,
  BarChart3,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface FieldTypeDefinition {
  type: string
  label: string
  icon: LucideIcon
  hasPlaceholder: boolean
  hasOptions: boolean
  defaultLabel: string
}

export const FIELD_TYPES: FieldTypeDefinition[] = [
  {
    type: 'short-text',
    label: 'Short Text',
    icon: Type,
    hasPlaceholder: true,
    hasOptions: false,
    defaultLabel: 'Short Answer',
  },
  {
    type: 'long-text',
    label: 'Long Text',
    icon: AlignLeft,
    hasPlaceholder: true,
    hasOptions: false,
    defaultLabel: 'Long Answer',
  },
  {
    type: 'checkbox',
    label: 'Checkbox',
    icon: CheckSquare,
    hasPlaceholder: false,
    hasOptions: true,
    defaultLabel: 'Select all that apply',
  },
  {
    type: 'select',
    label: 'Dropdown',
    icon: ChevronDown,
    hasPlaceholder: true,
    hasOptions: true,
    defaultLabel: 'Choose one',
  },
  {
    type: 'radio',
    label: 'Radio Buttons',
    icon: Circle,
    hasPlaceholder: false,
    hasOptions: true,
    defaultLabel: 'Select one option',
  },
  {
    type: 'date',
    label: 'Date Picker',
    icon: Calendar,
    hasPlaceholder: true,
    hasOptions: false,
    defaultLabel: 'Select a date',
  },
  {
    type: 'number',
    label: 'Number',
    icon: Hash,
    hasPlaceholder: true,
    hasOptions: false,
    defaultLabel: 'Enter a number',
  },
  {
    type: 'file',
    label: 'File Upload',
    icon: Upload,
    hasPlaceholder: false,
    hasOptions: false,
    defaultLabel: 'Upload a file',
  },
  {
    type: 'rating',
    label: 'Rating',
    icon: Star,
    hasPlaceholder: false,
    hasOptions: false,
    defaultLabel: 'Rate from 1 to 5',
  },
  {
    type: 'email',
    label: 'Email',
    icon: Mail,
    hasPlaceholder: true,
    hasOptions: false,
    defaultLabel: 'Email Address',
  },
  {
    type: 'divider',
    label: 'Section Divider',
    icon: Minus,
    hasPlaceholder: false,
    hasOptions: false,
    defaultLabel: 'Section Divider',
  },
  {
    type: 'slider',
    label: 'Slider (Range)',
    icon: Sliders,
    hasPlaceholder: false,
    hasOptions: false,
    defaultLabel: 'Select a value',
  },
  {
    type: 'signature',
    label: 'Signature',
    icon: PenTool,
    hasPlaceholder: false,
    hasOptions: false,
    defaultLabel: 'Sign here',
  },
  {
    type: 'image-upload',
    label: 'Image Upload',
    icon: Image,
    hasPlaceholder: false,
    hasOptions: false,
    defaultLabel: 'Upload an image',
  },
  {
    type: 'section-header',
    label: 'Section Header',
    icon: Heading2,
    hasPlaceholder: false,
    hasOptions: false,
    defaultLabel: 'Section Title',
  },
  {
    type: 'matrix',
    label: 'Matrix / Grid',
    icon: Table,
    hasPlaceholder: false,
    hasOptions: true,
    defaultLabel: 'Matrix Question',
  },
  {
    type: 'yes-no',
    label: 'Yes/No Toggle',
    icon: ToggleLeft,
    hasPlaceholder: false,
    hasOptions: false,
    defaultLabel: 'Yes or No?',
  },
  {
    type: 'url',
    label: 'URL Input',
    icon: Link,
    hasPlaceholder: true,
    hasOptions: false,
    defaultLabel: 'Enter URL',
  },
  {
    type: 'poll',
    label: 'Poll / Voting',
    icon: BarChart3,
    hasPlaceholder: false,
    hasOptions: true,
    defaultLabel: 'Poll Question',
  },
]

export function getFieldTypeDefinition(type: string): FieldTypeDefinition {
  return (
    FIELD_TYPES.find((ft) => ft.type === type) || {
      type,
      label: type,
      icon: Type,
      hasPlaceholder: false,
      hasOptions: false,
      defaultLabel: type,
    }
  )
}
