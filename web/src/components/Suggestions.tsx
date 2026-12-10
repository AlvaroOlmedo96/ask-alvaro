interface SuggestionsProps {
  items: string[];
  onPick: (text: string) => void;
}

export default function Suggestions({ items, onPick }: SuggestionsProps) {
  return (
    <div className="suggestions">
      <ul role="list">
        {items.map((item) => (
          <li key={item}>
            <button type="button" onClick={() => onPick(item)}>
              {item}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}