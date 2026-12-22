export function PolicyList({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <>
      {items.map(({ question, answer }) => (
        <div key={question}>
          <strong>{question}</strong>
          <p>{answer}</p>
        </div>
      ))}
    </>
  );
}
