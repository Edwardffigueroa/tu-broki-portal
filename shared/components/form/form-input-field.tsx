'use client'

import * as React from 'react'
import { Controller, useFormContext, type FieldPath, type FieldValues } from 'react-hook-form'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/shared/lib/utils'
import { Label } from '@/shared/components/ui/label'
import { Input } from '@/shared/components/ui/input'

export const formFieldVariants = cva('space-y-2', {
  variants: {
    state: {
      default: '',
      error: '',
      disabled: 'opacity-60',
    },
  },
  defaultVariants: {
    state: 'default',
  },
})

type BaseProps = Omit<React.ComponentProps<'input'>, 'onChange' | 'value'> &
  VariantProps<typeof formFieldVariants> & {
    label: string
    helperText?: string
    labelClassName?: string
    containerClassName?: string
  }

export type FormInputFieldProps<TFieldValues extends FieldValues> = BaseProps & {
  name: FieldPath<TFieldValues>
  formatValue?: (value: string) => string
}

export function FormInputField<TFieldValues extends FieldValues>({
  name,
  label,
  helperText,
  required,
  state,
  className = '',
  labelClassName = '',
  containerClassName = '',
  formatValue,
  ...props
}: FormInputFieldProps<TFieldValues>) {
  const { control } = useFormContext<TFieldValues>()
  const baseId = String(name)
  const helperId = `${baseId}-description`
  const errorId = `${baseId}-error`

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const fieldStateClass = fieldState.error
          ? 'error'
          : props.disabled
            ? 'disabled'
            : state || 'default'
        return (
          <div className={cn(formFieldVariants({ state: fieldStateClass }), containerClassName)}>
            <Label htmlFor={baseId} className={cn('text-sm font-medium', labelClassName)}>
              {label}
              {required && <span className="text-destructive ml-1">*</span>}
            </Label>
            <Input
              id={baseId}
              {...props}
              value={(field.value as string) ?? ''}
              onChange={(e) => field.onChange(formatValue ? formatValue(e.target.value) : e.target.value)}
              className={cn(fieldState.error && 'border-destructive focus-visible:ring-destructive', className)}
              aria-invalid={!!fieldState.error}
              aria-describedby={fieldState.error ? `${helperId} ${errorId}` : helperId}
            />
            {helperText && (
              <p id={helperId} className="text-xs text-muted-foreground">
                {helperText}
              </p>
            )}
            {fieldState.error && (
              <p id={errorId} className="text-xs text-destructive">
                {fieldState.error.message}
              </p>
            )}
          </div>
        )
      }}
    />
  )
}
