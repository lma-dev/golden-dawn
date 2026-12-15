export function RevealText({ children }: { children: string }) {
  return (
    <span data-text-reveal>
      {children.split(/(\s+)/).map((part, index) => (
        part.trim() ? <span className="reveal-word" key={index}>{part}</span> : part
      ))}
    </span>
  );
}
