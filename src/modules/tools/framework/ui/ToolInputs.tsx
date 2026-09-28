"use client";

import type {
  ChangeEvent,
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/cn";

type FieldFrameProps = {
  children: React.ReactNode;
  error?: string;
  help?: string;
  id: string;
  label: string;
};

function FieldFrame({ children, error, help, id, label }: FieldFrameProps) {
  const descriptionId = help ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className="space-y-2">
      <label
        className="block text-sm font-semibold text-content-primary"
        htmlFor={id}
      >
        {label}
      </label>
      {children}
      {help ? (
        <p className="text-sm text-content-secondary" id={descriptionId}>
          {help}
        </p>
      ) : null}
      {error ? (
        <p
          className="text-sm font-medium text-danger-700"
          id={errorId}
          role="alert"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

function describedBy(id: string, help?: string, error?: string) {
  return (
    [help ? `${id}-help` : null, error ? `${id}-error` : null]
      .filter(Boolean)
      .join(" ") || undefined
  );
}

export type TextToolInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "id" | "onChange" | "value"
> & {
  error?: string;
  help?: string;
  id: string;
  label: string;
  onValueChange: (value: string) => void;
  value: string;
};

export function TextToolInput({
  error,
  help,
  id,
  label,
  onValueChange,
  value,
  ...props
}: TextToolInputProps) {
  return (
    <FieldFrame error={error} help={help} id={id} label={label}>
      <Input
        {...props}
        aria-describedby={describedBy(id, help, error)}
        id={id}
        invalid={Boolean(error)}
        onChange={(event: ChangeEvent<HTMLInputElement>) =>
          onValueChange(event.target.value)
        }
        value={value}
      />
    </FieldFrame>
  );
}

export function NumberToolInput(props: TextToolInputProps) {
  return (
    <TextToolInput
      {...props}
      inputMode="decimal"
      pattern="[+-]?[0-9.,]*"
      type="text"
    />
  );
}

export type SelectToolInputProps = Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "id" | "onChange" | "value"
> & {
  error?: string;
  help?: string;
  id: string;
  label: string;
  onValueChange: (value: string) => void;
  options: readonly { label: string; value: string }[];
  value: string;
};

export function SelectToolInput({
  error,
  help,
  id,
  label,
  onValueChange,
  options,
  value,
  ...props
}: SelectToolInputProps) {
  return (
    <FieldFrame error={error} help={help} id={id} label={label}>
      <select
        {...props}
        aria-describedby={describedBy(id, help, error)}
        aria-invalid={Boolean(error) || undefined}
        className="min-h-11 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-base text-content-primary shadow-xs focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-slate-100"
        id={id}
        onChange={(event: ChangeEvent<HTMLSelectElement>) =>
          onValueChange(event.target.value)
        }
        value={value}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldFrame>
  );
}

export function UnitSelectToolInput(props: SelectToolInputProps) {
  return <SelectToolInput {...props} />;
}

export type BooleanToolInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "checked" | "id" | "onChange" | "type"
> & {
  checked: boolean;
  help?: string;
  id: string;
  label: string;
  onCheckedChange: (checked: boolean) => void;
};

export function BooleanToolInput({
  checked,
  help,
  id,
  label,
  onCheckedChange,
  ...props
}: BooleanToolInputProps) {
  return (
    <div className="space-y-2">
      <label
        className="flex min-h-11 items-center gap-3 text-sm font-semibold text-content-primary"
        htmlFor={id}
      >
        <input
          {...props}
          aria-describedby={help ? `${id}-help` : undefined}
          checked={checked}
          className="size-5 accent-brand-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500"
          id={id}
          onChange={(event) => onCheckedChange(event.target.checked)}
          type="checkbox"
        />
        {label}
      </label>
      {help ? (
        <p className="text-sm text-content-secondary" id={`${id}-help`}>
          {help}
        </p>
      ) : null}
    </div>
  );
}

export type PasteTableToolInputProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "id" | "onChange" | "value"
> & {
  error?: string;
  help?: string;
  id: string;
  label: string;
  onValueChange: (value: string) => void;
  value: string;
};

export function PasteTableToolInput({
  error,
  help,
  id,
  label,
  onValueChange,
  value,
  ...props
}: PasteTableToolInputProps) {
  return (
    <FieldFrame error={error} help={help} id={id} label={label}>
      <textarea
        {...props}
        aria-describedby={describedBy(id, help, error)}
        aria-invalid={Boolean(error) || undefined}
        className={cn(
          "min-h-36 w-full resize-y rounded-md border border-slate-300 bg-white p-3.5 font-mono text-sm text-content-primary shadow-xs focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-slate-100",
          error &&
            "border-danger-600 focus:border-danger-600 focus:ring-danger-100",
        )}
        id={id}
        onChange={(event: ChangeEvent<HTMLTextAreaElement>) =>
          onValueChange(event.target.value)
        }
        value={value}
      />
    </FieldFrame>
  );
}

export type RepeatingRow = Readonly<Record<string, string>>;

export function RepeatingRowsToolInput({
  columns,
  id,
  label,
  maximumRows,
  onRowsChange,
  rows,
}: {
  columns: readonly { id: string; label: string }[];
  id: string;
  label: string;
  maximumRows?: number;
  onRowsChange: (rows: readonly RepeatingRow[]) => void;
  rows: readonly RepeatingRow[];
}) {
  const updateCell = (rowIndex: number, columnId: string, value: string) => {
    onRowsChange(
      rows.map((row, index) =>
        index === rowIndex ? { ...row, [columnId]: value } : row,
      ),
    );
  };

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold text-content-primary">
        {label}
      </legend>
      {rows.map((row, rowIndex) => (
        <div
          className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]"
          key={`${id}-${rowIndex}`}
        >
          {columns.map((column) => (
            <div key={column.id}>
              <label
                className="sr-only"
                htmlFor={`${id}-${rowIndex}-${column.id}`}
              >
                {column.label}, linha {rowIndex + 1}
              </label>
              <Input
                aria-label={`${column.label}, linha ${rowIndex + 1}`}
                id={`${id}-${rowIndex}-${column.id}`}
                onChange={(event) =>
                  updateCell(rowIndex, column.id, event.target.value)
                }
                value={row[column.id] ?? ""}
              />
            </div>
          ))}
          <button
            aria-label={`Remover linha ${rowIndex + 1}`}
            className="min-h-11 rounded-md border border-slate-300 px-3 font-semibold text-content-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500"
            onClick={() =>
              onRowsChange(rows.filter((_, index) => index !== rowIndex))
            }
            type="button"
          >
            Remover
          </button>
        </div>
      ))}
      <button
        className="min-h-11 rounded-md border border-slate-300 px-4 font-semibold text-content-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500"
        disabled={maximumRows !== undefined && rows.length >= maximumRows}
        onClick={() =>
          onRowsChange([
            ...rows,
            Object.fromEntries(columns.map((column) => [column.id, ""])),
          ])
        }
        type="button"
      >
        Adicionar linha
      </button>
    </fieldset>
  );
}
