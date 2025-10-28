import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Calendar } from '@/components/ui/calendar'
import { Star, Upload, BarChart3 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { FormFields } from '@/server/lib/appwrite.types'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'

interface FieldRendererProps {
  field: FormFields
  disabled?: boolean
}

export function FieldRenderer({ field, disabled = true }: FieldRendererProps) {
  // Parse options from JSON string or use as array
  let rows: string[] = []
  if (field.options) {
    if (typeof field.options === 'string') {
      try {
        const parsed = JSON.parse(field.options)
        rows = Array.isArray(parsed) ? parsed : []
      } catch {
        // If parsing fails, treat as empty array
        rows = []
      }
    } else if (Array.isArray(field.options)) {
      // Already an array (backwards compatibility)
      rows = field.options
    }
  }

  // Parse columns from placeholder for matrix field
  let columns: string[] = ['Col 1', 'Col 2', 'Col 3']
  if (field.fieldType === 'matrix' && field.placeholder) {
    try {
      const parsed = JSON.parse(field.placeholder)
      if (Array.isArray(parsed) && parsed.length > 0) {
        columns = parsed
      }
    } catch {
      // Keep default columns if parsing fails
    }
  }

  // Parse poll mode from placeholder
  let pollMode: 'single' | 'multiple' = 'single'
  if (field.fieldType === 'poll' && field.placeholder) {
    try {
      const config = JSON.parse(field.placeholder)
      pollMode = config.mode || 'single'
    } catch {
      // Keep default single mode
    }
  }

  switch (field.fieldType) {
    case 'short-text':
      return (
        <Input
          placeholder={field.placeholder || 'Enter your answer'}
          disabled={disabled}
          className="w-full"
        />
      )

    case 'long-text':
      return (
        <Textarea
          placeholder={field.placeholder || 'Enter your answer'}
          disabled={disabled}
          className="w-full min-h-[100px]"
        />
      )

    case 'checkbox':
      return (
        <div className="space-y-2">
          {rows.map((option, index) => (
            <div key={index} className="flex items-center space-x-2">
              <Checkbox id={`${field.$id}-${index}`} disabled={disabled} />
              <Label
                htmlFor={`${field.$id}-${index}`}
                className="text-sm font-normal cursor-pointer"
              >
                {option}
              </Label>
            </div>
          ))}
        </div>
      )

    case 'select':
      return (
        <Select disabled={disabled}>
          <SelectTrigger className="w-full">
            <SelectValue
              placeholder={field.placeholder || 'Select an option'}
            />
          </SelectTrigger>
          <SelectContent>
            {rows.map((option, index) => (
              <SelectItem key={index} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )

    case 'radio':
      return (
        <RadioGroup disabled={disabled}>
          {rows.map((option, index) => (
            <div key={index} className="flex items-center space-x-2">
              <RadioGroupItem
                value={option}
                id={`${field.$id}-${index}`}
                disabled={disabled}
              />
              <Label
                htmlFor={`${field.$id}-${index}`}
                className="text-sm font-normal cursor-pointer"
              >
                {option}
              </Label>
            </div>
          ))}
        </RadioGroup>
      )

    case 'date':
      return (
        <div className="border border-gray-200 rounded-md p-3 bg-gray-50">
          <Calendar mode="single" disabled={disabled} />
        </div>
      )

    case 'number':
      return (
        <Input
          type="number"
          placeholder={field.placeholder || 'Enter a number'}
          disabled={disabled}
          className="w-full"
        />
      )

    case 'file':
      return (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
          <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
          <p className="text-sm text-gray-500">
            {disabled ? 'File upload (preview)' : 'Click to upload file'}
          </p>
        </div>
      )

    case 'rating':
      return (
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className="w-8 h-8 text-yellow-400 fill-yellow-400 cursor-pointer"
            />
          ))}
        </div>
      )

    case 'email':
      return (
        <Input
          type="email"
          placeholder={field.placeholder || 'Enter your email'}
          disabled={disabled}
          className="w-full"
        />
      )

    case 'divider':
      return <div className="border-t-2 border-gray-300 my-4" />

    case 'slider':
      return (
        <div className="space-y-4">
          <Slider
            defaultValue={[50]}
            max={100}
            step={1}
            disabled={disabled}
            className="w-full"
          />
          <div className="flex justify-between text-sm text-gray-500">
            <span>0</span>
            <span>50</span>
            <span>100</span>
          </div>
        </div>
      )

    case 'signature':
      return (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 bg-gray-50">
          <p className="text-sm text-gray-500 text-center">
            Signature area (preview)
          </p>
        </div>
      )

    case 'image-upload':
      return (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
          <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
          <p className="text-sm text-gray-500">Image upload (preview)</p>
        </div>
      )

    case 'section-header':
      return (
        <div className="space-y-2">
          <h3 className="text-2xl font-bold text-gray-900">{field.label}</h3>
          {field.placeholder && (
            <p className="text-sm text-gray-600">{field.placeholder}</p>
          )}
        </div>
      )

    case 'matrix':
      return (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr>
                <th className="border border-gray-300 bg-gray-50 p-2"></th>
                {columns.map((col, idx) => (
                  <th
                    key={idx}
                    className="border border-gray-300 bg-gray-50 p-2 text-sm font-medium"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIdx) => (
                <tr key={rowIdx}>
                  <td className="border border-gray-300 p-2 font-medium text-sm">
                    {row}
                  </td>
                  <RadioGroup disabled={disabled} className="contents">
                    {columns.map((col, colIdx) => (
                      <td
                        key={colIdx}
                        className="border border-gray-300 p-2 text-center"
                      >
                        <RadioGroupItem
                          value={`${rowIdx}-${colIdx}`}
                          disabled={disabled}
                        />
                      </td>
                    ))}
                  </RadioGroup>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )

    case 'yes-no':
      return (
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-700">No</span>
          <Switch disabled={disabled} />
          <span className="text-sm text-gray-700">Yes</span>
        </div>
      )

    case 'url':
      return (
        <Input
          type="url"
          placeholder={field.placeholder || 'https://example.com'}
          disabled={disabled}
          className="w-full"
        />
      )

    case 'poll':
      return (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
            <BarChart3 className="w-4 h-4" />
            <span>
              {pollMode === 'single' ? 'Single choice' : 'Multiple choice'}
            </span>
          </div>
          <div className="space-y-2">
            {pollMode === 'single' ? (
              <RadioGroup disabled={disabled}>
                {rows.map((option, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <RadioGroupItem
                      value={option}
                      id={`${field.$id}-${index}`}
                      disabled={disabled}
                    />
                    <Label
                      htmlFor={`${field.$id}-${index}`}
                      className="text-sm font-normal cursor-pointer"
                    >
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            ) : (
              rows.map((option, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <Checkbox id={`${field.$id}-${index}`} disabled={disabled} />
                  <Label
                    htmlFor={`${field.$id}-${index}`}
                    className="text-sm font-normal cursor-pointer"
                  >
                    {option}
                  </Label>
                </div>
              ))
            )}
          </div>
          {disabled && (
            <p className="text-xs text-gray-400 italic">
              Poll preview (voting disabled)
            </p>
          )}
        </div>
      )

    default:
      return (
        <div className="p-4 border border-gray-300 rounded bg-gray-50">
          <p className="text-sm text-gray-500">
            Unknown field type: {field.fieldType}
          </p>
        </div>
      )
  }
}
