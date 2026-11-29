export const DISPLAY = "'Big Shoulders Display', 'Bebas Neue', Oswald, 'Arial Narrow', Impact, sans-serif"

export const initials = (name) =>
  name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')
