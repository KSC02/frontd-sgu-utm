export function calcularImc(pesoKg: number, tallaCm: number): number {
  const tallaM = tallaCm / 100;
  return +(pesoKg / (tallaM * tallaM)).toFixed(1);
}

export function clasificarImc(imc: number): string {
  if (imc < 18.5) return 'Bajo peso';
  if (imc < 25) return 'Normal';
  if (imc < 30) return 'Sobrepeso';
  if (imc < 35) return 'Obesidad I';
  if (imc < 40) return 'Obesidad II';
  return 'Obesidad III';
}

export const CATEGORIAS_IMC = ['Bajo peso', 'Normal', 'Sobrepeso', 'Obesidad I', 'Obesidad II', 'Obesidad III'];