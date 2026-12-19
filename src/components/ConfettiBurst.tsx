const PIECES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${(i * 3.7) % 98}%`,
  delay: `${(i % 7) * 0.08}s`,
  duration: `${1.5 + (i % 5) * 0.22}s`,
  color: ['#FF8C42', '#FF7CA3', '#FFD166', '#52D98B', '#70A1FF'][i % 5],
  size: i % 2 === 0 ? 10 : 7,
}));

export function ConfettiBurst({ active }: { active: boolean }) {
  if (!active) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden max-w-[480px] mx-auto">
      {PIECES.map((p) => (
        <span
          key={p.id}
          style={{
            position: 'absolute',
            top: '-12px',
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size * 1.4}px`,
            backgroundColor: p.color,
            borderRadius: '3px',
            animation: `confettiFall ${p.duration} ease-out ${p.delay} forwards`,
          }}
        />
      ))}
    </div>
  );
}
