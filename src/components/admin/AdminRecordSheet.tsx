import { useEffect, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import type { AdminEntityConfig } from "@/types/admin";

interface AdminRecordSheetProps {
  config: AdminEntityConfig;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record: Record<string, unknown> | null; // null = creating new
  onSave: (values: Record<string, unknown>) => Promise<void>;
}

export function AdminRecordSheet({
  config,
  open,
  onOpenChange,
  record,
  onSave,
}: AdminRecordSheetProps) {
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setValues(record ?? {});
  }, [record, open]);

  function setField(key: string, value: unknown) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave() {
    setSaving(true);
    try {
      await onSave(values);
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  }

  const missingRequired = config.fields.some(
    (f) => f.required && !String(values[f.key] ?? "").trim(),
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>
            {record ? `Edit ${config.singular.toLowerCase()}` : `New ${config.singular.toLowerCase()}`}
          </SheetTitle>
        </SheetHeader>

        <div className="mt-6 flex flex-col gap-4">
          {config.fields.map((field) => (
            <div key={field.key}>
              <label htmlFor={field.key} className="text-xs text-muted-foreground">
                {field.label}
                {field.required && <span className="text-destructive"> *</span>}
              </label>

              {field.type === "textarea" && (
                <Textarea
                  id={field.key}
                  className="mt-1"
                  rows={4}
                  value={String(values[field.key] ?? "")}
                  onChange={(e) => setField(field.key, e.target.value)}
                />
              )}

              {(field.type === "text" || field.type === "url" || field.type === "date") && (
                <Input
                  id={field.key}
                  type={field.type === "date" ? "date" : field.type === "url" ? "url" : "text"}
                  className="mt-1"
                  value={String(values[field.key] ?? "")}
                  onChange={(e) => setField(field.key, e.target.value)}
                />
              )}

              {field.type === "select" && (
                <Select
                  value={String(values[field.key] ?? "")}
                  onValueChange={(v) => setField(field.key, v)}
                >
                  <SelectTrigger id={field.key} className="mt-1">
                    <SelectValue placeholder={`Choose ${field.label.toLowerCase()}`} />
                  </SelectTrigger>
                  <SelectContent>
                    {field.options?.map((opt) => (
                      <SelectItem key={opt} value={opt}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          ))}
        </div>

        <SheetFooter className="mt-8">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving || missingRequired}>
            {saving ? "Saving…" : "Save"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
