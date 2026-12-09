import { TestPsicologico } from '../interfaces/test.interface';

import { EGEP } from './egep';
import { GAD7 } from './gad7';
import { HAMILTON } from './hamilton';
import { ROSENBERG } from './rosenberg';
import { SISCO } from './sisco';
import { BECK_IDEACION } from './beck-ideacion';
import { DASS21 } from './dass21';
import { PSS } from './pss14';
import { COOPERSMITH } from './coopersmith';
import { SALAMANCA } from './salamanca';
import { IDARE } from './idare';
import { IDERE } from './idere';

export const CATALOGO_TESTS: TestPsicologico[] = [
    GAD7,
    HAMILTON,
    SISCO,
    ROSENBERG,
    EGEP,
    BECK_IDEACION,
    DASS21,
    PSS,
    COOPERSMITH,
    SALAMANCA,
    IDARE,
    IDERE,
];

export function obtenerTestPorId(id: string): TestPsicologico | undefined {
    return CATALOGO_TESTS.find((t) => t.id === id);
}