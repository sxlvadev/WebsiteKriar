import { analyzeDuplexSheets, classifyDocument } from "./document-classifier.js";
import { bookTiers, prices, monochromeRates } from "./pricing-tables.js";

export function getBookTier(copies) {
  if (!Number.isSafeInteger(copies) || copies < 1) {
    throw new RangeError("Informe uma quantidade inteira e positiva de livros.");
  }
  return copies < 100 ? bookTiers.ate99 : bookTiers.aPartir100;
}

export function calculateBookPricing(pageCount, category, { printer, paper, mode, copies }) {
  const tier = getBookTier(copies);
  const rates = prices[printer][tier.id][category];
  const column = paper === "A3" ? 2 : 0;
  const duplexSheets = mode === "duplex" ? Math.floor(pageCount / 2) : 0;
  const simplexSheets = pageCount - 2 * duplexSheets;
  const salePerCopyCents = duplexSheets * rates[column + 1] + simplexSheets * rates[column];
  const saleTotalCents = salePerCopyCents * copies;
  if (!Number.isSafeInteger(saleTotalCents)) throw new RangeError("O preço excede o limite de cálculo.");
  return {
    tier: tier.id,
    marginPercent: tier.marginPercent,
    duplexSheets,
    simplexSheets,
    sheetsPerCopy: duplexSheets + simplexSheets,
    salePerCopyCents,
    saleTotalCents,
  };
}

export function quotePrintJob(pages, documentCategory, settings) {
  const { ink, copies, mode, printer, paper } = settings;
  if (ink === "color") return calculateBookPricing(pages.length, documentCategory, settings);

  const tier = getBookTier(copies);
  const colorPages = ink === "mixed" ? pages.filter(page => page.hasColor) : [];
  const duplexAnalysis = ink === "mixed" && mode === "duplex" ? analyzeDuplexSheets(pages) : null;
  const colorCategory = duplexAnalysis ? duplexAnalysis.colorCategory
    : colorPages.length ? classifyDocument(colorPages).automaticCategory : null;
  const colorRates = prices[printer][tier.id][colorCategory];
  const monoRates = monochromeRates[printer][copies <= 100 ? "small" : "large"];
  const step = mode === "duplex" ? 2 : 1;
  let colorSheets = 0;
  let salePerCopyCents = 0;
  for (let i = 0; i < pages.length; i += step) {
    const back = step === 2 ? pages[i + 1] : undefined;
    const color = ink === "mixed" && (pages[i].hasColor || back?.hasColor);
    if (color) colorSheets++;
    const column = (paper === "A3" ? 2 : 0) + (back ? 1 : 0);
    salePerCopyCents += (color ? colorRates : monoRates)[column];
  }
  const saleTotalCents = salePerCopyCents * copies;
  if (!Number.isSafeInteger(saleTotalCents)) throw new RangeError("O preço excede o limite de cálculo.");
  const sheetsPerCopy = Math.ceil(pages.length / step);
  const duplexSheets = mode === "duplex" ? Math.floor(pages.length / 2) : 0;
  return { sheetsPerCopy, duplexSheets, simplexSheets: sheetsPerCopy - duplexSheets,
    salePerCopyCents, saleTotalCents, colorSheets, monoSheets: sheetsPerCopy - colorSheets, colorCategory,
    colorSheetAverage: duplexAnalysis?.colorAverage };
}
