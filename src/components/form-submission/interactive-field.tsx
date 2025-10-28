import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Star, BarChart3, Check } from 'lucide-react'
import type { FormFields } from '@/server/lib/appwrite.types'
import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'

interface InteractiveFieldProps {
  field: FormFields
  value: any
  onChange: (value: any) => void
  error?: string
}

export function InteractiveField({
  field,
  value,
  onChange,
  error,
}: InteractiveFieldProps) {
  const [rating, setRating] = useState<number>(0)
  const [hoverRating, setHoverRating] = useState<number>(0)
  const [isDrawing, setIsDrawing] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Parse options from JSON string or use as array
  const getFieldOptions = (): string[] => {
    if (!field.options) return []

    if (typeof field.options === 'string') {
      try {
        const parsed = JSON.parse(field.options)
        return Array.isArray(parsed) ? parsed : []
      } catch {
        return []
      }
    } else if (Array.isArray(field.options)) {
      return field.options
    }

    return []
  }

  const fieldOptions = getFieldOptions()

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true)
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const rect = canvas.getBoundingClientRect()
    ctx.beginPath()
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top)
  }

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const rect = canvas.getBoundingClientRect()
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top)
    ctx.strokeStyle = '#000'
    ctx.lineWidth = 2
    ctx.stroke()
  }

  const handleCanvasMouseUp = () => {
    setIsDrawing(false)
    const canvas = canvasRef.current
    if (!canvas) return
    onChange(canvas.toDataURL())
  }

  const clearSignature = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    onChange(null)
  }

  const renderField = () => {
    switch (field.fieldType) {
      case 'short-text':
        return (
          <Input
            placeholder={field.placeholder || 'Enter text...'}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            className={error ? 'border-red-500' : ''}
          />
        )

      case 'long-text':
        return (
          <Textarea
            placeholder={field.placeholder || 'Enter text...'}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            rows={4}
            className={error ? 'border-red-500' : ''}
          />
        )

      case 'checkbox':
        const checkboxSelected = value || []
        return (
          <div className="space-y-3">
            {fieldOptions.map((option, index) => (
              <div key={index} className="flex items-center gap-2">
                <Checkbox
                  id={`${field.$id}-${index}`}
                  checked={checkboxSelected.includes(option)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      onChange([...checkboxSelected, option])
                    } else {
                      onChange(
                        checkboxSelected.filter((o: string) => o !== option),
                      )
                    }
                  }}
                />
                <Label htmlFor={`${field.$id}-${index}`}>{option}</Label>
              </div>
            ))}
          </div>
        )

      case 'radio':
        return (
          <RadioGroup value={value || ''} onValueChange={onChange}>
            {fieldOptions.map((option, index) => (
              <div key={index} className="flex items-center gap-2">
                <RadioGroupItem value={option} id={`${field.$id}-${index}`} />
                <Label htmlFor={`${field.$id}-${index}`}>{option}</Label>
              </div>
            ))}
          </RadioGroup>
        )

      case 'select':
        return (
          <Select value={value || ''} onValueChange={onChange}>
            <SelectTrigger className={error ? 'border-red-500' : ''}>
              <SelectValue
                placeholder={field.placeholder || 'Select an option'}
              />
            </SelectTrigger>
            <SelectContent>
              {fieldOptions.map((option, index) => (
                <SelectItem key={index} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )

      case 'date':
        return (
          <Input
            type="date"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            className={error ? 'border-red-500' : ''}
          />
        )

      case 'number':
        return (
          <Input
            type="number"
            placeholder={field.placeholder || 'Enter number'}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            className={error ? 'border-red-500' : ''}
          />
        )

      case 'email':
        return (
          <Input
            type="email"
            placeholder={field.placeholder || 'email@example.com'}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            className={error ? 'border-red-500' : ''}
          />
        )

      case 'file':
        return (
          <Input
            type="file"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) {
                onChange(file.name)
              }
            }}
            className={`cursor-pointer ${error ? 'border-red-500' : ''}`}
          />
        )

      case 'rating':
        const currentRating = value || rating
        return (
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => {
                  setRating(star)
                  onChange(star)
                }}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="transition-colors"
              >
                <Star
                  className={`w-8 h-8 ${
                    star <= (hoverRating || currentRating)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              </button>
            ))}
          </div>
        )

      case 'divider':
        return <hr className="border-t-2 border-gray-300 my-4" />

      case 'slider':
        return (
          <div className="space-y-2">
            <Slider
              value={[value || 50]}
              onValueChange={(vals) => onChange(vals[0])}
              min={0}
              max={100}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-sm text-gray-500">
              <span>0</span>
              <span>{value || 50}</span>
              <span>100</span>
            </div>
          </div>
        )

      case 'signature':
        return (
          <div className="space-y-2">
            <canvas
              ref={canvasRef}
              width={500}
              height={150}
              onMouseDown={handleCanvasMouseDown}
              onMouseMove={handleCanvasMouseMove}
              onMouseUp={handleCanvasMouseUp}
              onMouseLeave={handleCanvasMouseUp}
              className="border-2 border-gray-300 rounded-lg w-full cursor-crosshair bg-white"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={clearSignature}
            >
              Clear Signature
            </Button>
          </div>
        )

      case 'image-upload':
        return (
          <div className="space-y-2">
            <Input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) {
                  const reader = new FileReader()
                  reader.onloadend = () => {
                    onChange(reader.result as string)
                  }
                  reader.readAsDataURL(file)
                }
              }}
              className={`cursor-pointer ${error ? 'border-red-500' : ''}`}
            />
            {value && (
              <img
                src={value}
                alt="Preview"
                className="max-w-xs rounded border"
              />
            )}
          </div>
        )

      case 'section-header':
        return (
          <div className="py-2">
            <h3 className="text-xl font-semibold text-gray-900">
              {field.label}
            </h3>
            {field.placeholder && (
              <p className="text-sm text-gray-500 mt-1">{field.placeholder}</p>
            )}
          </div>
        )

      case 'matrix':
        const rows =
          fieldOptions.length > 0 ? fieldOptions : ['Row 1', 'Row 2', 'Row 3']

        // Parse columns from placeholder
        let columns: string[] = ['Col 1', 'Col 2', 'Col 3']
        if (field.placeholder) {
          try {
            const parsed = JSON.parse(field.placeholder)
            if (Array.isArray(parsed) && parsed.length > 0) {
              columns = parsed
            }
          } catch {
            // Keep default columns if parsing fails
          }
        }

        const matrixValue = value || {}

        return (
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-300">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-gray-300 p-2"></th>
                  {columns.map((col, i) => (
                    <th
                      key={i}
                      className="border border-gray-300 p-2 text-sm font-medium"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    <td className="border border-gray-300 p-2 font-medium text-sm">
                      {row}
                    </td>
                    <RadioGroup
                      value={matrixValue[row] || ''}
                      onValueChange={(val) => {
                        onChange({ ...matrixValue, [row]: val })
                      }}
                      className="contents"
                    >
                      {columns.map((col, colIndex) => (
                        <td
                          key={colIndex}
                          className="border border-gray-300 p-2 text-center"
                        >
                          <RadioGroupItem
                            value={col}
                            className="mx-auto cursor-pointer"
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
          <div className="flex items-center gap-3">
            <Label htmlFor={`${field.$id}-toggle`}>No</Label>
            <Switch
              id={`${field.$id}-toggle`}
              checked={value === true || value === 'yes'}
              onCheckedChange={(checked) => onChange(checked ? 'yes' : 'no')}
            />
            <Label htmlFor={`${field.$id}-toggle`}>Yes</Label>
          </div>
        )

      case 'url':
        return (
          <Input
            type="url"
            placeholder={field.placeholder || 'https://example.com'}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            className={error ? 'border-red-500' : ''}
          />
        )

      case 'poll':
        // Parse poll mode from placeholder
        let pollMode: 'single' | 'multiple' = 'single'
        if (field.placeholder) {
          try {
            const config = JSON.parse(field.placeholder)
            pollMode = config.mode || 'single'
          } catch {
            // Keep default single mode
          }
        }

        const pollOptions = fieldOptions
        const selectedPollValue = value || (pollMode === 'multiple' ? [] : '')
        const pollSelectedOptions =
          pollMode === 'multiple'
            ? Array.isArray(selectedPollValue)
              ? selectedPollValue
              : []
            : []

        // Interactive Bar Chart Poll UI
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-purple-600">
              <BarChart3 className="w-4 h-4" />
              <span>
                {pollMode === 'single'
                  ? 'Single choice poll'
                  : 'Multiple choice poll'}
              </span>
            </div>

            <div className="space-y-2">
              {pollOptions.map((option, index) => {
                const isSelected =
                  pollMode === 'single'
                    ? selectedPollValue === option
                    : pollSelectedOptions.includes(option)

                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => {
                      if (pollMode === 'single') {
                        // Single selection - replace current value
                        onChange(option)
                      } else {
                        // Multiple selection - toggle option
                        if (isSelected) {
                          onChange(
                            pollSelectedOptions.filter(
                              (o: string) => o !== option,
                            ),
                          )
                        } else {
                          onChange([...pollSelectedOptions, option])
                        }
                      }
                    }}
                    className={`
                      w-full text-left p-4 rounded-lg border-2 transition-all duration-200
                      ${
                        isSelected
                          ? 'border-purple-500 bg-purple-50 shadow-md'
                          : 'border-gray-200 bg-white hover:border-purple-300 hover:bg-purple-50/50'
                      }
                    `}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1">
                        <div
                          className={`
                          w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all
                          ${
                            isSelected
                              ? 'border-purple-500 bg-purple-500'
                              : 'border-gray-300'
                          }
                        `}
                        >
                          {isSelected && (
                            <Check className="w-3 h-3 text-white" />
                          )}
                        </div>
                        <span
                          className={`font-medium ${
                            isSelected ? 'text-purple-700' : 'text-gray-700'
                          }`}
                        >
                          {option}
                        </span>
                      </div>

                      {/* Visual bar representation */}
                      <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden ml-4">
                        <div
                          className={`h-full transition-all duration-500 ${
                            isSelected
                              ? 'bg-gradient-to-r from-purple-500 to-purple-600'
                              : 'bg-gray-300'
                          }`}
                          style={{
                            width: isSelected ? '100%' : '0%',
                          }}
                        />
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>

            {pollMode === 'multiple' && pollSelectedOptions.length > 0 && (
              <p className="text-sm text-gray-500 mt-2">
                {pollSelectedOptions.length}{' '}
                {pollSelectedOptions.length === 1 ? 'option' : 'options'}{' '}
                selected
              </p>
            )}
          </div>
        )

      default:
        return (
          <Input
            placeholder="Unknown field type"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
          />
        )
    }
  }

  return (
    <div className="space-y-2">
      {field.fieldType !== 'divider' &&
        field.fieldType !== 'section-header' && (
          <Label className="text-base">
            {field.label}
            {field.required && <span className="text-red-500 ml-1">*</span>}
          </Label>
        )}
      {renderField()}
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
}
