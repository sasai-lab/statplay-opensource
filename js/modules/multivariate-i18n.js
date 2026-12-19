import { localize } from './localize.js';
// Copy is selected by the page language; both pages share the calculations.
export const t = (ja, en) => document.documentElement.lang === 'en' ? en : ja;
export const labels = [t(localize('味', "口味", "口味"), 'Taste'), t(localize('接客', "服务", "服務"), 'Service'), t(localize('静かさ', "安静程度", "安靜程度"), 'Quietness'), t(localize('席の快適さ', "座位舒适度", "座位舒適度"), 'Seating'), t(localize('内装', "装修", "裝修"), 'Décor'), t(localize('価格の納得感', "价格合理性", "價格合理性"), 'Value for money')];
