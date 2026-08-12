import { useState } from 'react';

/**
 * Simple chip-style tag input. Enter or comma commits the current text as a
 * tag; Backspace on an empty field pops the last tag.
 *
 * Props:
 *   value    string[]
 *   onChange (nextTags: string[]) => void
 */
const TagInput = ({ value = [], onChange, placeholder = 'Type and press Enter…' }) => {
  const [draft, setDraft] = useState('');

  const commitDraft = () => {
    const tag = draft.trim();
    if (tag && !value.includes(tag)) {
      onChange([...value, tag]);
    }
    setDraft('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      commitDraft();
    } else if (e.key === 'Backspace' && draft === '' && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  const removeTag = (tag) => {
    onChange(value.filter((t) => t !== tag));
  };

  return (
    <div className="mt-1 flex min-h-[42px] flex-wrap items-center gap-1.5 rounded-md border border-gray-300 px-2 py-1.5 focus-within:ring-2 focus-within:ring-brand-500">
      {value.map((tag) => (
        <span
          key={tag}
          className="flex items-center gap-1 rounded bg-brand-50 px-2 py-1 text-xs font-medium text-brand-700"
        >
          {tag}
          <button
            type="button"
            onClick={() => removeTag(tag)}
            aria-label={`Remove ${tag}`}
            className="text-brand-500 hover:text-brand-800"
          >
            ✕
          </button>
        </span>
      ))}
      <input
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={commitDraft}
        placeholder={value.length === 0 ? placeholder : ''}
        className="min-w-[120px] flex-1 border-0 p-1 text-sm focus:outline-none focus:ring-0"
      />
    </div>
  );
};

export default TagInput;
