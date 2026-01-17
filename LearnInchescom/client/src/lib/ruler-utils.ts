// Common fractions used in ruler measurements
const FRACTIONS = [
  '1/16"', '1/8"', '3/16"', '1/4"', '5/16"', '3/8"', '7/16"', '1/2"',
  '9/16"', '5/8"', '11/16"', '3/4"', '13/16"', '7/8"', '15/16"',
  '1 1/16"', '1 1/8"', '1 3/16"', '1 1/4"', '1 5/16"', '1 3/8"', '1 7/16"', '1 1/2"',
  '1 9/16"', '1 5/8"', '1 11/16"', '1 3/4"', '1 13/16"', '1 7/8"', '1 15/16"',
  '2 1/16"', '2 1/8"', '2 3/16"', '2 1/4"', '2 5/16"', '2 3/8"', '2 7/16"', '2 1/2"',
  '2 9/16"', '2 5/8"', '2 11/16"', '2 3/4"', '2 13/16"', '2 7/8"', '2 15/16"',
  '3 1/16"', '3 1/8"', '3 3/16"', '3 1/4"', '3 5/16"', '3 3/8"', '3 7/16"', '3 1/2"',
  '3 9/16"', '3 5/8"', '3 11/16"', '3 3/4"', '3 13/16"', '3 7/8"', '3 15/16"',
  '4 1/16"', '4 1/8"', '4 3/16"', '4 1/4"', '4 5/16"', '4 3/8"', '4 7/16"', '4 1/2"',
  '4 9/16"', '4 5/8"', '4 11/16"', '4 3/4"', '4 13/16"', '4 7/8"', '4 15/16"',
  '5 1/16"', '5 1/8"', '5 3/16"', '5 1/4"', '5 5/16"', '5 3/8"', '5 7/16"', '5 1/2"',
  '5 9/16"', '5 5/8"', '5 11/16"', '5 3/4"', '5 13/16"', '5 7/8"', '5 15/16"'
];

export function generateRandomFraction(): string {
  return FRACTIONS[Math.floor(Math.random() * FRACTIONS.length)];
}

export function convertFractionToSixteenths(fraction: string): number {
  // Remove the quote mark
  const cleanFraction = fraction.replace('"', '');
  
  // Handle whole number + fraction (like "1 3/16")
  if (cleanFraction.includes(' ')) {
    const [whole, frac] = cleanFraction.split(' ');
    const wholeNumber = parseInt(whole, 10);
    const fracSixteenths = convertSimpleFractionToSixteenths(frac);
    return wholeNumber * 16 + fracSixteenths;
  }
  
  // Handle simple fractions (like "3/16")
  return convertSimpleFractionToSixteenths(cleanFraction);
}

function convertSimpleFractionToSixteenths(fraction: string): number {
  const fractionMap: { [key: string]: number } = {
    '1/16': 1, '1/8': 2, '3/16': 3, '1/4': 4,
    '5/16': 5, '3/8': 6, '7/16': 7, '1/2': 8,
    '9/16': 9, '5/8': 10, '11/16': 11, '3/4': 12,
    '13/16': 13, '7/8': 14, '15/16': 15
  };
  
  return fractionMap[fraction] || 0;
}

export function calculateMeasurementFromPosition(pixelX: number): number {
  // Each inch = 200px, each 1/16" = 12.5px
  const sixteenths = Math.round(pixelX / 12.5);
  return Math.max(0, Math.min(96, sixteenths)); // Clamp between 0 and 96 (6 inches)
}

export function snapToNearestMark(pixelX: number): number {
  // Each 1/16" = 12.5px, snap to the nearest mark
  const sixteenths = Math.round(pixelX / 12.5);
  return Math.max(0, Math.min(96, sixteenths)) * 12.5; // Convert back to pixel position
}

export function formatFraction(sixteenths: number): string {
  if (sixteenths === 0) return '0"';
  
  const inches = Math.floor(sixteenths / 16);
  const remainder = sixteenths % 16;
  
  if (remainder === 0) {
    return `${inches}"`;
  }
  
  // Simplify the fraction
  const simplified = simplifyFraction(remainder, 16);
  
  if (inches === 0) {
    return `${simplified}"`;
  } else {
    return `${inches} ${simplified}"`;
  }
}

function simplifyFraction(numerator: number, denominator: number): string {
  const gcd = (a: number, b: number): number => b === 0 ? a : gcd(b, a % b);
  const commonDivisor = gcd(numerator, denominator);
  
  const simplifiedNum = numerator / commonDivisor;
  const simplifiedDenom = denominator / commonDivisor;
  
  return `${simplifiedNum}/${simplifiedDenom}`;
}
