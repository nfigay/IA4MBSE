export function formatRequirementDetail(requirement, translate) {
  const source = requirement.sourceRef ||
    translate('runtime.sourceMissing');

  const status = requirement.status === 'candidate'
    ? translate('runtime.statusCandidate')
    : requirement.status ||
      translate('runtime.statusMissing');

  return translate('runtime.source', {source}) +
    ' · ' + status;
}

export function formatServiceInfo(info, translate) {
  if (
    info?.status === 'unavailable' &&
    info.reason ===
      'GitHub Pages : service local non connecté (mode navigateur autonome)'
  ) {
    return translate('runtime.serviceUnavailable', {
      reason: translate('runtime.standaloneService')
    });
  }

  // Preserve the original technical diagnostic.
  return JSON.stringify(info, null, 2);
}

export function formatRequirementError(error, translate) {
  const message = String(error?.message ?? error);

  const keys = {
    'Texte requis': 'runtime.requirementTextRequired',
    'Référence source requise': 'runtime.requirementSourceRequired'
  };

  const key = Object.hasOwn(keys, message)
    ? keys[message]
    : null;

  return key
    ? translate(key, {defaultValue: message})
    : message;
}
