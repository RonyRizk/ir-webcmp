import { FunctionalComponent, h } from '@stencil/core';
import { t } from '@/services/locale/t';

/** What the Direct Rate Optimizer does, its name in bold; the sentence as is when a translation leaves the name out. */
export const OptimizerDescription: FunctionalComponent = () => {
  const name = t('Lcz_DirectRateOptimizer', { fallback: 'Direct Rate Optimizer' });
  const sentence = t('Lcz_UseDirectRateOptimizer', { fallback: 'Use the %1 to match or sell lower than your lowest online reseller.', params: [name] });
  const at = sentence.indexOf(name);
  if (at === -1) {
    return <p part="card-description">{sentence}</p>;
  }
  return (
    <p part="card-description">
      {sentence.slice(0, at)}
      <strong part="card-description-name">{name}</strong>
      {sentence.slice(at + name.length)}
    </p>
  );
};
