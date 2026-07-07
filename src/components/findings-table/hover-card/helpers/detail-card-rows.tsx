type DetailCardEyebrowProps = {
  children: React.ReactNode
}

export function DetailCardEyebrow({ children }: DetailCardEyebrowProps) {
  return <span className="text-eyebrow text-ink-subtle">{children}</span>
}
