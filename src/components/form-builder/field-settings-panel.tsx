import { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { X, Plus, Trash2 } from 'lucide-react'
import type { FormFields } from '@/server/lib/appwrite.types'
import { getFieldTypeDefinition } from '@/lib/field-types'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface FieldSettingsPanelProps {
  field: FormFields | null
  onUpdate: (updates: Partial<FormFields>) => void
  onClose: () => void
}

export function FieldSettingsPanel({
  field,
  onUpdate,
  onClose,
}: FieldSettingsPanelProps) {
  const [label, setLabel] = useState('')
  const [placeholder, setPlaceholder] = useState('')
  const [required, setRequired] = useState(false)
  const [options, setOptions] = useState<string[]>([])
  const [columns, setColumns] = useState<string[]>([])
  const [pollMode, setPollMode] = useState<'single' | 'multiple'>('single')

  useEffect(() => {
    if (field) {
      setLabel(field.label)
      setRequired(field.required)
      setOptions(field.options || [])

      // For matrix fields, parse columns from placeholder
      if (field.fieldType === 'matrix') {
        try {
          const cols = field.placeholder
            ? JSON.parse(field.placeholder)
            : ['Col 1', 'Col 2', 'Col 3']
          setColumns(Array.isArray(cols) ? cols : ['Col 1', 'Col 2', 'Col 3'])
        } catch {
          setColumns(['Col 1', 'Col 2', 'Col 3'])
        }
      } else if (field.fieldType === 'poll') {
        // For poll fields, parse poll mode from placeholder
        try {
          const config = field.placeholder ? JSON.parse(field.placeholder) : {}
          setPollMode(config.mode || 'single')
        } catch {
          setPollMode('single')
        }
      } else {
        setPlaceholder(field.placeholder || '')
      }
    }
  }, [field])

  if (!field) {
    return (
      <div className="w-80 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 flex items-center justify-center">
        <p className="text-gray-500 dark:text-gray-400 text-sm text-center px-4">
          Select a field to edit its properties
        </p>
      </div>
    )
  }

  const fieldDef = getFieldTypeDefinition(field.fieldType)
  const isMatrixField = field.fieldType === 'matrix'
  const isPollField = field.fieldType === 'poll'

  const handleLabelBlur = () => {
    if (label !== field.label) {
      onUpdate({ label })
    }
  }

  const handlePlaceholderBlur = () => {
    if (placeholder !== field.placeholder) {
      onUpdate({ placeholder: placeholder || null })
    }
  }

  const handleRequiredChange = (checked: boolean) => {
    setRequired(checked)
    onUpdate({ required: checked })
  }

  const handleAddOption = () => {
    const newOptions = [...options, `Option ${options.length + 1}`]
    setOptions(newOptions)
    onUpdate({ options: newOptions })
  }

  const handleRemoveOption = (index: number) => {
    const newOptions = options.filter((_, i) => i !== index)
    setOptions(newOptions)
    onUpdate({ options: newOptions.length > 0 ? newOptions : null })
  }

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options]
    newOptions[index] = value
    setOptions(newOptions)
  }

  const handleOptionBlur = () => {
    onUpdate({ options: options.length > 0 ? options : null })
  }

  // Matrix column handlers
  const handleAddColumn = () => {
    const newColumns = [...columns, `Col ${columns.length + 1}`]
    setColumns(newColumns)
    onUpdate({ placeholder: JSON.stringify(newColumns) })
  }

  const handleRemoveColumn = (index: number) => {
    const newColumns = columns.filter((_, i) => i !== index)
    setColumns(newColumns)
    onUpdate({
      placeholder: newColumns.length > 0 ? JSON.stringify(newColumns) : null,
    })
  }

  const handleColumnChange = (index: number, value: string) => {
    const newColumns = [...columns]
    newColumns[index] = value
    setColumns(newColumns)
  }

  const handleColumnBlur = () => {
    onUpdate({
      placeholder: columns.length > 0 ? JSON.stringify(newColumns) : null,
    })
  }

  // Poll mode handler
  const handlePollModeChange = (mode: 'single' | 'multiple') => {
    setPollMode(mode)
    onUpdate({ placeholder: JSON.stringify({ mode }) })
  }

  return (
    <div className="w-80 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <h2 className="font-semibold text-gray-900 dark:text-gray-100">
          Field Settings
        </h2>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          onClick={onClose}
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {/* Field Type (Read-only) */}
          <div>
            <Label className="text-sm text-gray-500 dark:text-gray-400">
              Field Type
            </Label>
            <p className="mt-1 text-sm font-medium text-gray-900 dark:text-gray-100">
              {fieldDef.label}
            </p>
          </div>

          {/* Label */}
          {field.fieldType !== 'divider' && (
            <div className="space-y-2">
              <Label htmlFor="field-label">Label</Label>
              <Input
                id="field-label"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                onBlur={handleLabelBlur}
                placeholder="Enter field label"
              />
            </div>
          )}

          {/* Placeholder (not for matrix or poll) */}
          {fieldDef.hasPlaceholder && !isMatrixField && !isPollField && (
            <div className="space-y-2">
              <Label htmlFor="field-placeholder">Placeholder (Optional)</Label>
              <Input
                id="field-placeholder"
                value={placeholder}
                onChange={(e) => setPlaceholder(e.target.value)}
                onBlur={handlePlaceholderBlur}
                placeholder="Enter placeholder text"
              />
            </div>
          )}

          {/* Required Toggle */}
          {field.fieldType !== 'divider' && (
            <div className="flex items-center justify-between">
              <Label htmlFor="field-required">Required Field</Label>
              <Switch
                id="field-required"
                checked={required}
                onCheckedChange={handleRequiredChange}
              />
            </div>
          )}

          {/* Poll Mode Selection */}
          {isPollField && (
            <div className="space-y-2">
              <Label htmlFor="poll-mode">Selection Mode</Label>
              <Select value={pollMode} onValueChange={handlePollModeChange}>
                <SelectTrigger id="poll-mode">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="single">Single Selection</SelectItem>
                  <SelectItem value="multiple">Multiple Selection</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {pollMode === 'single'
                  ? 'Users can select only one option'
                  : 'Users can select multiple options'}
              </p>
            </div>
          )}

          {/* Rows (for matrix field - renamed from Options) */}
          {isMatrixField && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Rows (Questions)</Label>
                <Button size="sm" variant="outline" onClick={handleAddOption}>
                  <Plus className="w-4 h-4 mr-1" />
                  Add
                </Button>
              </div>

              <div className="space-y-2">
                {options.map((option, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={option}
                      onChange={(e) =>
                        handleOptionChange(index, e.target.value)
                      }
                      onBlur={handleOptionBlur}
                      placeholder={`Row ${index + 1}`}
                    />
                    {options.length > 1 && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="px-2"
                        onClick={() => handleRemoveOption(index)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              {options.length === 0 && (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  No rows added yet. Click "Add" to create one.
                </p>
              )}
            </div>
          )}

          {/* Columns (for matrix field - NEW!) */}
          {isMatrixField && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Columns (Choices)</Label>
                <Button size="sm" variant="outline" onClick={handleAddColumn}>
                  <Plus className="w-4 h-4 mr-1" />
                  Add
                </Button>
              </div>

              <div className="space-y-2">
                {columns.map((column, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={column}
                      onChange={(e) =>
                        handleColumnChange(index, e.target.value)
                      }
                      onBlur={handleColumnBlur}
                      placeholder={`Column ${index + 1}`}
                    />
                    {columns.length > 1 && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="px-2"
                        onClick={() => handleRemoveColumn(index)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              {columns.length === 0 && (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  No columns added yet. Click "Add" to create one.
                </p>
              )}
            </div>
          )}

          {/* Options (for select, radio, checkbox, poll - not matrix) */}
          {fieldDef.hasOptions && !isMatrixField && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>{isPollField ? 'Poll Options' : 'Options'}</Label>
                <Button size="sm" variant="outline" onClick={handleAddOption}>
                  <Plus className="w-4 h-4 mr-1" />
                  Add
                </Button>
              </div>

              <div className="space-y-2">
                {options.map((option, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={option}
                      onChange={(e) =>
                        handleOptionChange(index, e.target.value)
                      }
                      onBlur={handleOptionBlur}
                      placeholder={`Option ${index + 1}`}
                    />
                    {options.length > 1 && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="px-2"
                        onClick={() => handleRemoveOption(index)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              {options.length === 0 && (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  No options added yet. Click "Add" to create one.
                </p>
              )}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
