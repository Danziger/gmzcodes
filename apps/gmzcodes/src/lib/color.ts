function componentToHex(channel: number) {
  const hex = channel.toString(16);

  return hex.length === 1 ? `0${ hex }` : hex;
}

export function rgbToHex(red: number, green: number, blue: number) {
  return `#${ componentToHex(red) }${ componentToHex(green) }${ componentToHex(blue) }`.toUpperCase();
}
