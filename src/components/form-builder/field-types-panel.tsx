import { FIELD_TYPES } from '@/lib/field-types'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'

interface FieldTypesPanelProps {
  onAddField: (fieldType: string) => void
  isAddingField: boolean
}

export function FieldTypesPanel({
  onAddField,
  isAddingField,
}: FieldTypesPanelProps) {
  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col h-full">
      <div className="p-4 border-b border-gray-200 flex-shrink-0">
        <h2 className="font-semibold text-gray-900">Field Types</h2>
        <p className="text-sm text-gray-500 mt-1">Click to add to your form</p>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 hover:scrollbar-thumb-gray-400">
        <div className="p-4 space-y-2">
          {FIELD_TYPES.map((fieldType) => {
            const Icon = fieldType.icon
            return (
              <Button
                key={fieldType.type}
                variant="outline"
                className="w-full justify-start gap-3 h-auto py-3"
                onClick={() => onAddField(fieldType.type)}
                disabled={isAddingField}
              >
                {isAddingField ? (
                  <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
                ) : (
                  <Icon className="w-5 h-5 text-gray-600" />
                )}
                <span className="text-sm font-medium">{fieldType.label}</span>
              </Button>
            )
          })}
        </div>
      </div>

      {isAddingField && (
        <div className="p-4 border-t border-gray-200 bg-blue-50 flex-shrink-0">
          <div className="flex items-center gap-2 text-sm text-blue-700">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Adding field...</span>
          </div>
        </div>
      )}
    </div>
  )
}
