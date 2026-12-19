// BayesPlay pages share the same simulation code across their JA and EN URLs.
export const isEnglish = () => typeof document !== 'undefined' && document.documentElement.lang === 'en';
export const text = (ja, en) => isEnglish() ? en : ja;
