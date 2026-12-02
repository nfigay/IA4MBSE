export function translateFinding(finding, translate) {
  const code = String(finding?.code ?? 'UNKNOWN');
  const fallback = String(finding?.message ?? code);

  return translate(`validation.${code}`, {
    ...finding?.params,
    defaultValue: fallback
  }) ?? fallback;
}

export function formatFinding(finding, translate) {
  const code = String(finding?.code ?? 'UNKNOWN');

  return `[${code}] ${translateFinding(finding, translate)}`;
}

export function formatFindings(findings, translate, separator = '\n') {
  return findings
    .map(finding => formatFinding(finding, translate))
    .join(separator);
}
