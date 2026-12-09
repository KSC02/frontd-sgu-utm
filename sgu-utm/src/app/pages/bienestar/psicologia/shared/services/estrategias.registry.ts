import { EstrategiaEvaluacion } from '../interfaces/resultado.interface';
import {
  estrategiaCoopersmith,
  estrategiaDass21,
  estrategiaHamilton,
  estrategiaRosenberg,
  estrategiaPss,
  estrategiaBeckIdeacion,
  estrategiaEgep,
  estrategiaSisco,
  estrategiaGad7,
  estrategiaSalamanca,
  estrategiaIdare,
  estrategiaIdere,
} from '../psychological-test';

// Motor de calificación de cada test, buscado por su id
export const ESTRATEGIAS: Record<string, EstrategiaEvaluacion> = {
  hamilton: estrategiaHamilton,
  rosenberg: estrategiaRosenberg,
  coopersmith: estrategiaCoopersmith,
  dass21: estrategiaDass21,
  pss: estrategiaPss,
  'beck-ideacion': estrategiaBeckIdeacion,
  egep: estrategiaEgep,
  sisco: estrategiaSisco,
  gad7: estrategiaGad7,
  salamanca: estrategiaSalamanca,
  idare: estrategiaIdare,
  idere: estrategiaIdere,
}
  