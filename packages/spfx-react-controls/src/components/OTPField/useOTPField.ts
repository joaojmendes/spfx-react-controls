import { useCallback, useRef, useMemo } from 'react';
import { atom, useAtomValue, useSetAtom } from 'jotai';

import type { OTPValidationType } from './IOTPFieldProps';

/* Validation helpers */

const VALIDATION_REGEXP: Record<Exclude<OTPValidationType, 'none'>, RegExp> = {
  numeric: /[^\d]/g,
  alpha: /[^a-zA-Z]/g,
  alphanumeric: /[^a-zA-Z0-9]/g,
};

const INPUT_MODE_MAP: Record<OTPValidationType, 'numeric' | 'text'> = {
  numeric: 'numeric',
  alpha: 'text',
  alphanumeric: 'text',
  none: 'text',
};

/** Strip whitespace, apply validation, clamp to length */
const sanitize = (
  raw: string,
  length: number,
  validationType: OTPValidationType,
  sanitizeValue?: (value: string) => string,
): string => {
  let cleaned = raw.replace(/\s/g, '');

  if (validationType !== 'none') {
    cleaned = cleaned.replace(VALIDATION_REGEXP[validationType], '');
  } else if (sanitizeValue) {
    cleaned = sanitizeValue(cleaned);
  }

  return cleaned.slice(0, length);
};

/* Jotai state */

interface OTPState {
  value: string;
  focusedIndex: number;
}

const createOTPStateAtom = (initial: string) =>
  atom<OTPState>({ value: initial, focusedIndex: -1 });

/* Hook */

export interface UseOTPFieldOptions {
  length: number;
  value?: string;
  defaultValue?: string;
  validationType: OTPValidationType;
  sanitizeValue?: (value: string) => string;
  onChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  disabled?: boolean;
  readOnly?: boolean;
}

export const useOTPField = (options: UseOTPFieldOptions) => {
  const {
    length,
    value: controlledValue,
    defaultValue = '',
    validationType,
    sanitizeValue: sanitizeValueFn,
    onChange,
    onComplete,
    disabled = false,
    readOnly = false,
  } = options;

  const isControlled = controlledValue !== undefined;
  const onChangeRef = useRef(onChange);
  const onCompleteRef = useRef(onComplete);
  onChangeRef.current = onChange;
  onCompleteRef.current = onComplete;

  const stateAtomRef = useRef(createOTPStateAtom(sanitize(defaultValue, length, validationType, sanitizeValueFn)));
  const state = useAtomValue(stateAtomRef.current);
  const setState = useSetAtom(stateAtomRef.current);

  // Sync controlled value → atom
  const internalValue = isControlled
    ? sanitize(controlledValue, length, validationType, sanitizeValueFn)
    : state.value;

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const focusSlot = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(index, length - 1));
      inputRefs.current[clamped]?.focus();
      inputRefs.current[clamped]?.select();
    },
    [length],
  );

  const setValue = useCallback(
    (nextValue: string) => {
      const sanitized = sanitize(nextValue, length, validationType, sanitizeValueFn);

      if (!isControlled) {
        setState((prev) => ({ ...prev, value: sanitized }));
      }

      onChangeRef.current?.(sanitized);

      if (sanitized.length === length) {
        onCompleteRef.current?.(sanitized);
      }
    },
    [length, validationType, sanitizeValueFn, isControlled, setState],
  );

  const handleChange = useCallback(
    (index: number, event: React.ChangeEvent<HTMLInputElement>) => {
      if (disabled || readOnly) return;

      const rawInput = event.currentTarget.value;
      const digits = sanitize(rawInput, length, validationType, sanitizeValueFn);

      if (digits === '') {
        // Deletion happened — remove character at index
        const next = internalValue.slice(0, index) + internalValue.slice(index + 1);
        setValue(next);
        return;
      }

      // Multi-char paste into first input or single char edit
      const prefix = internalValue.slice(0, index);
      const suffix = internalValue.slice(index + digits.length);
      const next = sanitize(`${prefix}${digits}${suffix}`, length, validationType, sanitizeValueFn);

      setValue(next);

      // Advance focus
      const nextIndex = Math.min(index + digits.length, length - 1);
      requestAnimationFrame(() => focusSlot(nextIndex));
    },
    [internalValue, length, validationType, sanitizeValueFn, disabled, readOnly, setValue, focusSlot],
  );

  const handleKeyDown = useCallback(
    (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
      if (disabled) return;

      const { key } = event;

      if (key === 'Backspace') {
        event.preventDefault();

        if (readOnly) return;

        const charAtIndex = internalValue[index] ?? '';

        if (charAtIndex !== '') {
          const next = internalValue.slice(0, index) + internalValue.slice(index + 1);
          setValue(next);
          focusSlot(index);
        } else if (index > 0) {
          const next = internalValue.slice(0, index - 1) + internalValue.slice(index);
          setValue(next);
          focusSlot(index - 1);
        }
        return;
      }

      if (key === 'Delete') {
        event.preventDefault();
        if (readOnly) return;
        const next = internalValue.slice(0, index) + internalValue.slice(index + 1);
        setValue(next);
        return;
      }

      if (key === 'ArrowLeft') {
        event.preventDefault();
        focusSlot(Math.max(0, index - 1));
        return;
      }

      if (key === 'ArrowRight') {
        event.preventDefault();
        focusSlot(Math.min(length - 1, index + 1));
        return;
      }

      if (key === 'Home') {
        event.preventDefault();
        focusSlot(0);
        return;
      }

      if (key === 'End') {
        event.preventDefault();
        focusSlot(Math.max(internalValue.length - 1, 0));
        return;
      }
    },
    [internalValue, length, disabled, readOnly, setValue, focusSlot],
  );

  const handlePaste = useCallback(
    (index: number, event: React.ClipboardEvent<HTMLInputElement>) => {
      if (disabled || readOnly) return;

      event.preventDefault();

      const raw = event.clipboardData?.getData('text/plain') ?? '';
      const digits = sanitize(raw, length, validationType, sanitizeValueFn);

      if (!digits) return;

      const prefix = internalValue.slice(0, index);
      const next = sanitize(`${prefix}${digits}`, length, validationType, sanitizeValueFn);

      setValue(next);

      const nextIndex = Math.min(index + digits.length, length - 1);
      requestAnimationFrame(() => focusSlot(nextIndex));
    },
    [internalValue, length, validationType, sanitizeValueFn, disabled, readOnly, setValue, focusSlot],
  );

  const handleFocus = useCallback(
    (index: number) => {
      // Jump to the first empty slot if clicking ahead of value
      if (index > internalValue.length) {
        focusSlot(Math.min(internalValue.length, length - 1));
        return;
      }

      setState((prev) => ({ ...prev, focusedIndex: index }));
      inputRefs.current[index]?.select();
    },
    [internalValue.length, length, focusSlot, setState],
  );

  const handleBlur = useCallback(() => {
    setState((prev) => ({ ...prev, focusedIndex: -1 }));
  }, [setState]);

  const inputMode = useMemo(() => INPUT_MODE_MAP[validationType], [validationType]);

  return {
    value: internalValue,
    focusedIndex: state.focusedIndex,
    inputRefs,
    inputMode,
    handleChange,
    handleKeyDown,
    handlePaste,
    handleFocus,
    handleBlur,
    focusSlot,
  };
};
