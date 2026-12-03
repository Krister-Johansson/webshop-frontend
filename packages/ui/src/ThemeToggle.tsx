import { usePreference } from '@ui-sdk/react/preferences';
import { Moon, Sun } from 'lucide-react';
import { cn } from './cn';
import { colorScheme } from './color-scheme';
import { buttonGhost, buttonIcon } from './styles';

/** Switches between the light and the dark theme. */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolved } = usePreference(colorScheme);
  const next = resolved === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      aria-label={`Use the ${next} theme`}
      title={`Use the ${next} theme`}
      onClick={() => colorScheme.set(next)}
      className={cn(buttonGhost, buttonIcon, className)}
    >
      {resolved === 'dark' ? <Sun aria-hidden /> : <Moon aria-hidden />}
    </button>
  );
}
