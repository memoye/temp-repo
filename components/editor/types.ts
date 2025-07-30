export interface RichTextEditorProps {
  placeholder?: string;
  onChange?: (html: string) => void;
  maxLength?: number;
  showDelete?: boolean;
  className?: string;
  initialHtml?: string;
  hasError?: boolean;
  contentEditableClassName?: string;
}
