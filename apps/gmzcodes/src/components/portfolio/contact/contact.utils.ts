function copyWithFallback(value: string) {
  const field = document.createElement('textarea');

  field.value = value;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.left = '-9999px';
  document.body.appendChild(field);
  field.select();

  const copied = document.execCommand('copy');

  document.body.removeChild(field);

  if (!copied) throw new Error('copy failed');
}

export async function copyText(value: string) {
  try {
    if (!navigator.clipboard?.writeText) throw new Error('clipboard unavailable');

    await Promise.race([
      navigator.clipboard.writeText(value),
      new Promise((_, reject) => {
        window.setTimeout(() => reject(new Error('clipboard timeout')), 800);
      }),
    ]);
  } catch {
    copyWithFallback(value);
  }
}
