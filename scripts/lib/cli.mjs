export function parseArgs(argv, booleans = []) {
  const values = {}, positional = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith('--')) { positional.push(arg); continue; }
    const key = arg.slice(2);
    if (booleans.includes(key)) { values[key] = true; continue; }
    if (!argv[i+1] || argv[i+1].startsWith('--')) throw new Error(`--${key} requires a value`);
    values[key] = argv[++i];
  }
  return {values, positional};
}
export function positive(value, label) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) throw new Error(`${label} must be positive`);
  return number;
}
