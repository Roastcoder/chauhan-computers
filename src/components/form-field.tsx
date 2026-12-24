import { cloneElement, useId, type ReactElement, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ControlProps {
  id?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  required?: boolean;
}

interface Props {
  label: string;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  className?: string;
  children: ReactElement<ControlProps>;
}

/** Label, hint and inline error wired to a single input. */
export function FormField({ label, hint, error, optional, className, children }: Props) {
  const autoId = useId();
  const id = children.props.id || autoId;
  const noteId = `${id}-note`;
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="block text-sm font-medium text-foreground">
        {label}
        {optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </label>
      {cloneElement(children, {
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error || hint ? noteId : undefined,
      })}
      {error ? (
        <p id={noteId} role="alert" className="text-sm text-destructive">{error}</p>
      ) : hint ? (
        <p id={noteId} className="text-sm text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
