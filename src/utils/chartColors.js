export const getCSSVar = (name, fallback = '') => {
  if (typeof window === 'undefined') return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
};

export const getChartColors = () => ({
  green: getCSSVar('--green-mid', '#009c4a'),
  greenBright: getCSSVar('--green-bright', '#00b85c'),
  orange: getCSSVar('--orange-mid', '#ea580c'),
  text2: getCSSVar('--text-2', '#495057'),
  text3: getCSSVar('--text-3', '#6c757d'),
  border: getCSSVar('--border-soft', '#e9ecef'),
  statBlue: getCSSVar('--stat-blue-fg', '#3B82F6'),
  statOrange: getCSSVar('--stat-orange-fg', '#F97316'),
  statGreen: getCSSVar('--stat-green-fg', '#16A34A'),
  statPurple: getCSSVar('--stat-purple-fg', '#8B5CF6'),
});
