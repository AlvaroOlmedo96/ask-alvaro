import type { ChatMessage } from "../types";
import { renderMarkdown } from "../lib/markdown";

interface MessageProps {
  message: ChatMessage;
  thinking: string;
}

export default function Message({ message, thinking }: MessageProps) {
  const { role, text, streaming, error } = message;

  if (role === "user") {
    return (
      <div className="msg msg--user">
        <p className="msg__text">{text}</p>
      </div>
    );
  }

  return (
    <div className={`msg msg--assistant${error ? " msg--error" : ""}`}>
      {text.length === 0 && streaming ? (
        <p className="msg__thinking" aria-hidden="true">
          {thinking}
          <span className="msg__dots">
            <span />
            <span />
            <span />
          </span>
        </p>
      ) : (
        <div className="msg__text">
          {renderMarkdown(text)}
          {streaming && <span className="msg__caret" aria-hidden="true" />}
        </div>
      )}
    </div>
  );
}