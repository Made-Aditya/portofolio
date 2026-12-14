import { useEffect, useRef } from 'react';
import {
  Bold,
  Italic,
  Underline,
  RemoveFormatting,
  Type,
  Palette,
} from 'lucide-react';
import {
  ACCENT_OPTIONS,
  CURATED_FONTS,
  type AccentKey,
  type FontKey,
  type RichTextField,
} from '../types/portfolio';
import {
  accentKeyToClassName,
  fontKeyToCssFamily,
  sanitizeRichHtml,
  stripRichHtmlToPlainText,
} from '../utils/richText';

interface RichTextEditorFieldProps {
  label: string;
  value: RichTextField;
  multiline?: boolean;
  onChange: (next: RichTextField) => void;
}

export function RichTextEditorField({
  label,
  value,
  multiline = false,
  onChange,
}: RichTextEditorFieldProps) {
  const editorRef = useRef<HTMLDivElement>(null);

  // Sync external HTML updates only when the editor does not hold active typing focus
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (document.activeElement !== el && el.innerHTML !== value.html) {
      el.innerHTML = value.html;
    }
  }, [value.html]);

  const emitHtml = () => {
    const el = editorRef.current;
    if (!el) return;
    const clean = sanitizeRichHtml(el.innerHTML);
    onChange({ ...value, html: clean });
  };

  const applyCommand = (command: 'bold' | 'italic' | 'underline') => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(command, false);
    emitHtml();
  };

  const clearFormattingToNormal = () => {
    const el = editorRef.current;
    if (!el) return;
    const selection = window.getSelection();
    const hasRangeInside =
      selection &&
      !selection.isCollapsed &&
      selection.rangeCount > 0 &&
      el.contains(selection.anchorNode);

    if (hasRangeInside) {
      const range = selection.getRangeAt(0);
      const plainSelected = range.toString();
      range.deleteContents();
      range.insertNode(document.createTextNode(plainSelected));
      emitHtml();
    } else {
      const plain = stripRichHtmlToPlainText(el.innerHTML);
      el.innerHTML = plain;
      onChange({ html: sanitizeRichHtml(plain), font: 'inherit' });
    }
  };

  const wrapSelectionSpan = (opts: { font?: FontKey; accent?: AccentKey }) => {
    const el = editorRef.current;
    if (!el) return;
    const selection = window.getSelection();
    if (
      !selection ||
      selection.isCollapsed ||
      selection.rangeCount === 0 ||
      !el.contains(selection.anchorNode)
    ) {
      if (opts.font) {
        onChange({ ...value, font: opts.font });
      }
      return;
    }
    const range = selection.getRangeAt(0);
    const selectedText = range.toString();
    if (!selectedText) return;

    const span = document.createElement('span');
    if (opts.font && opts.font !== 'inherit') {
      span.setAttribute('data-font', opts.font);
      span.style.fontFamily = fontKeyToCssFamily(opts.font) ?? 'inherit';
    }
    if (opts.accent && opts.accent !== 'none') {
      span.setAttribute('data-accent', opts.accent);
      const cls = accentKeyToClassName(opts.accent);
      if (cls) span.className = cls;
    }
    span.textContent = selectedText;
    range.deleteContents();
    range.insertNode(span);
    emitHtml();
  };

  const blockFontFamily = fontKeyToCssFamily(value.font);

  return (
    <div
      className="rounded-xl border p-3.5"
      style={{ borderColor: 'var(--glass-border)' }}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold tracking-wide">{label}</span>

        {/* Formatting, Per-Word Font, Vibrant Color & Block Font Toolbar */}
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            title="Bold (Ctrl+B)"
            onMouseDown={(e) => {
              e.preventDefault();
              applyCommand('bold');
            }}
            className="btn-secondary-morph cursor-pointer p-1.5"
          >
            <Bold className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            title="Italic (Ctrl+I)"
            onMouseDown={(e) => {
              e.preventDefault();
              applyCommand('italic');
            }}
            className="btn-secondary-morph cursor-pointer p-1.5"
          >
            <Italic className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            title="Underline (Ctrl+U)"
            onMouseDown={(e) => {
              e.preventDefault();
              applyCommand('underline');
            }}
            className="btn-secondary-morph cursor-pointer p-1.5"
          >
            <Underline className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            title="Normal (Clear Bold/Italic/Underline/Color)"
            onMouseDown={(e) => {
              e.preventDefault();
              clearFormattingToNormal();
            }}
            className="btn-secondary-morph inline-flex cursor-pointer items-center gap-1 px-2 py-1 text-[11px] font-medium"
          >
            <RemoveFormatting className="h-3.5 w-3.5" />
            Normal
          </button>

          {/* Highlighted Word/Letter Font Picker (multi-font zine headlines!) */}
          <label
            className="inline-flex items-center gap-1 text-[11px]"
            title="Highlight word(s) first to mix fonts inside one heading, or change block font"
          >
            <Type className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
            <select
              aria-label={`${label} font`}
              value={value.font}
              onChange={(e) => {
                const nextFont = e.target.value as FontKey;
                const el = editorRef.current;
                const sel = window.getSelection();
                const hasSelection =
                  el &&
                  sel &&
                  !sel.isCollapsed &&
                  sel.rangeCount > 0 &&
                  el.contains(sel.anchorNode);
                if (hasSelection) {
                  wrapSelectionSpan({ font: nextFont });
                } else {
                  onChange({ ...value, font: nextFont });
                }
              }}
              className="btn-secondary-morph cursor-pointer px-2 py-1 text-[11px] font-medium"
            >
              {CURATED_FONTS.map((f) => (
                <option
                  key={f.key}
                  value={f.key}
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    color: 'var(--ink-primary)',
                  }}
                >
                  {f.label}
                </option>
              ))}
            </select>
          </label>

          {/* Vibrant Highlight Color Picker for selected word(s) */}
          <label
            className="inline-flex items-center gap-1 text-[11px]"
            title="Highlight word(s) first, then pick a vibrant pop color"
          >
            <Palette className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
            <select
              aria-label={`${label} vibrant word color`}
              value=""
              onChange={(e) => {
                const accent = e.target.value as AccentKey;
                if (accent) {
                  wrapSelectionSpan({ accent });
                }
              }}
              className="btn-secondary-morph cursor-pointer px-2 py-1 text-[11px] font-medium"
            >
              <option
                value=""
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  color: 'var(--ink-primary)',
                }}
              >
                Word Color...
              </option>
              {ACCENT_OPTIONS.map((a) => (
                <option
                  key={a.key}
                  value={a.key}
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    color: 'var(--ink-primary)',
                  }}
                >
                  {a.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div
        ref={editorRef}
        role="textbox"
        aria-label={label}
        aria-multiline={multiline}
        contentEditable
        suppressContentEditableWarning
        onInput={emitHtml}
        onBlur={emitHtml}
        onKeyDown={(e) => {
          if (!multiline && e.key === 'Enter') {
            e.preventDefault();
          }
        }}
        style={{
          fontFamily: blockFontFamily,
          borderColor: 'var(--glass-border)',
          backgroundColor: 'var(--bg-canvas)',
        }}
        className={`w-full rounded-lg border px-3 py-2 text-sm leading-relaxed focus:outline-none ${
          multiline ? 'min-h-[84px]' : 'min-h-[38px]'
        }`}
      />
    </div>
  );
}
