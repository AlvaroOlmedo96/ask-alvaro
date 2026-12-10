import { useState, type FormEvent, type KeyboardEvent } from "react";

interface ComposerProps {
  placeholder: string;
  sendLabel: string;
  stopLabel: string;
  busy: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
}

export default function Composer({
  placeholder,
  sendLabel,
  stopLabel,
  busy,
  onSend,
  onStop,
}: ComposerProps) {
  const [value, setValue] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    onSend(value);
    setValue("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit(e);
    }
  };

  return (
    <form className="composer" onSubmit={submit}>
      <label className="sr-only" htmlFor="composer-input">
        {placeholder}
      </label>
      <textarea
        id="composer-input"
        rows={1}
        value={value}
        placeholder={placeholder}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        maxLength={1000}
      />
      {busy ? (
        <button type="button" className="composer__btn composer__btn--stop" onClick={onStop}>
          {stopLabel}
        </button>
      ) : (
        <button
          type="submit"
          className="composer__btn"
          disabled={value.trim().length === 0}
        >
          {sendLabel}
        </button>
      )}
    </form>
  );
}