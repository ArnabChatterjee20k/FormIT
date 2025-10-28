import { useState } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { FieldRenderer } from './field-renderer'
import { Button } from '@/components/ui/button'
import { GripVertical, Trash2, Settings } from 'lucide-react'
import type { FormFields } from '@/server/lib/appwrite.types'

interface FormCanvasProps {
  fields: FormFields[]
  formTitle: string
  formDescription: string | null
  onFieldsReorder: (fields: FormFields[]) => void
  onFieldSelect: (field: FormFields) => void
  onFieldDelete: (fieldId: string) => void
  selectedFieldId: string | null
}

export function FormCanvas({
  fields,
  formTitle,
  formDescription,
  onFieldsReorder,
  onFieldSelect,
  onFieldDelete,
  selectedFieldId,
}: FormCanvasProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      const oldIndex = fields.findIndex((f) => f.$id === active.id)
      const newIndex = fields.findIndex((f) => f.$id === over.id)

      const reorderedFields = arrayMove(fields, oldIndex, newIndex)
      onFieldsReorder(reorderedFields)
    }
  }

  return (
    <div className="flex-1 bg-gray-50 flex flex-col overflow-hidden">
      <div className="p-4 bg-white border-b border-gray-200 flex-shrink-0">
        <h2 className="font-semibold text-gray-900">Form Preview</h2>
        <p className="text-sm text-gray-500 mt-1">
          Drag fields to reorder them
        </p>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="p-8">
          <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            {/* Form Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {formTitle}
              </h1>
              {formDescription && (
                <p className="text-gray-600">{formDescription}</p>
              )}
            </div>

            {/* Fields List */}
            {fields.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <p className="text-lg mb-2">No fields yet</p>
                <p className="text-sm">
                  Click a field type on the left to add it to your form
                </p>
              </div>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={fields.map((f) => f.$id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-6">
                    {fields.map((field) => (
                      <SortableFieldItem
                        key={field.$id}
                        field={field}
                        isSelected={selectedFieldId === field.$id}
                        onSelect={() => onFieldSelect(field)}
                        onDelete={() => onFieldDelete(field.$id)}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

interface SortableFieldItemProps {
  field: FormFields
  isSelected: boolean
  onSelect: () => void
  onDelete: () => void
}

function SortableFieldItem({
  field,
  isSelected,
  onSelect,
  onDelete,
}: SortableFieldItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: field.$id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative p-4 rounded-lg border-2 transition-all ${
        isSelected
          ? 'border-primary bg-primary/5'
          : 'border-gray-200 hover:border-gray-300'
      }`}
      onClick={onSelect}
    >
      {/* Drag Handle */}
      <div
        {...attributes}
        {...listeners}
        className="absolute left-0 top-1/2 -translate-y-1/2 -ml-3 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <div className="bg-white border border-gray-300 rounded p-1 shadow-sm">
          <GripVertical className="w-4 h-4 text-gray-400" />
        </div>
      </div>

      {/* Field Content */}
      <div className="pointer-events-none">
        <FieldRenderer field={field} disabled />
      </div>

      {/* Action Buttons */}
      <div className="absolute right-2 top-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          size="sm"
          variant="ghost"
          className="h-8 w-8 p-0"
          onClick={(e) => {
            e.stopPropagation()
            onSelect()
          }}
        >
          <Settings className="w-4 h-4" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
          onClick={(e) => {
            e.stopPropagation()
            onDelete()
          }}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  )
}
