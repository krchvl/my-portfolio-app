import { type ComponentPropsWithRef } from 'react';
import { Input } from '@/shared/ui/controls';
import { Search } from 'lucide-react';
import { useLang } from '@/shared/lib/localization';

export interface OperationSearchProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'value' | 'onChange'
> {
  value: string;
  onChange: (value: string) => void;
}

export function OperationSearch({ onChange, value, placeholder }: OperationSearchProps) {
  const { t } = useLang();

  const placeholderLang = placeholder ?? t.operations.searchPlaceholder;

  return (
    <div className="w-full max-w-md">
      <Input
        variant="default"
        size="md"
        placeholder={placeholderLang}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        leftIcon={<Search className="size-5" />}
        type="search"
      />
    </div>
  );
}
