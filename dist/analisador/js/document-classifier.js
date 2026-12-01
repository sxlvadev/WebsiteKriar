import { categories, classify, classifyPage } from "./page-classifier.js";

export function classifyDocument(pages) {
  if (!pages.length) throw new Error("Nenhuma página analisada.");
  const distribution = Object.fromEntries(categories.map((category) => [category, 0]));
  let sum = 0;
  for (const { category } of pages) {
    distribution[category]++;
    sum += category;
  }
  const average = sum / pages.length;
  return { distribution, average, automaticCategory: classify(average) };
}

export function analyzeDuplexSheets(pages) {
  let colorDuplex = 0;
  let monoDuplex = 0;
  let last = "-";
  const colorSheets = [];
  for (let i = 0; i < pages.length; i += 2) {
    const front = pages[i], back = pages[i + 1];
    const hasColor = front.hasColor || back?.hasColor;
    if (!back) last = hasColor ? "C" : "P";
    else if (hasColor) colorDuplex++;
    else monoDuplex++;
    if (hasColor) {
      const area = back ? (front.area + back.area) / 2 : front.area;
      const index = back ? (front.visualIndex + back.visualIndex) / 2 : front.visualIndex;
      colorSheets.push({ area, index });
    }
  }
  return {
    colorDuplex, monoDuplex, last,
    colorAverage: colorSheets.length ? colorSheets.reduce((sum, sheet) => sum + sheet.area, 0) / colorSheets.length : null,
    colorCategory: colorSheets.length ? classifyPage(colorSheets.reduce((sum, sheet) => sum + sheet.index, 0) / colorSheets.length).category : null,
  };
}
