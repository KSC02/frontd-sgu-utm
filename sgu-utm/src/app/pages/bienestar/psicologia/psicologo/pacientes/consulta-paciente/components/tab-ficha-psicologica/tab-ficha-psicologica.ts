import { Component, Input, OnChanges, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { FichaPsicologicaService } from '../../../../shared/services/ficha-psicologica.service';
import { FichaPsicologica } from '../../../../shared/models/ficha-psicologica.model';

// Catálogos de los selects; viven fuera de la clase porque no cambian en ejecución
const OPCIONES_VIVE_CON = [
  'Ambos padres', 'Solo la madre', 'Solo el padre', 'Familiares', 'Pareja', 'Solo/a', 'Otro',
];
const OPCIONES_RELACION = ['Buena', 'Regular', 'Mala'];
const OPCIONES_SI_NO = ['Sí', 'No'];
const CATALOGO_RASGOS = [
  'Introvertido', 'Extrovertido', 'Ansioso', 'Perfeccionista', 'Impulsivo',
  'Dependiente', 'Autoexigente', 'Inseguro', 'Resiliente', 'Otro',
];
const CATALOGO_TIPO_HABITO = [
  'Alimenticio', 'Sueño', 'Consumo de sustancias', 'Actividad física', 'Académico', 'Otro',
];
const CATALOGO_HABITO = [
  'Tabaco', 'Alcohol', 'Cafeína en exceso', 'Insomnio', 'Sedentarismo', 'Dieta desbalanceada', 'Ejercicio regular', 'Otro',
];

// "control" enlaza con el FormControl del mismo nombre; la plantilla pinta un selectbutton por cada uno
const CONTROLES_RELACION = [
  { control: 'relacionMama', label: 'Relación con la mamá' },
  { control: 'relacionPapa', label: 'Relación con el papá' },
  { control: 'relacionHermanos', label: 'Relación con los hermanos' },
  { control: 'relacionPadres', label: 'Relación entre los padres' },
  { control: 'relacionEsposo', label: 'Relación con el esposo/a' },
  { control: 'relacionHijos', label: 'Relación con los hijos' },
];
const CONTROLES_RIESGO = [
  { control: 'violenciaIntrafamiliar', label: '¿Existe violencia intrafamiliar?' },
  { control: 'abusoSustancias', label: '¿Existe abuso de sustancias adictivas en el seno familiar?' },
];

@Component({
  selector: 'app-tab-ficha-psicologica',
  standalone: true,
  imports: [ReactiveFormsModule, ButtonModule, InputTextModule, SelectModule, SelectButtonModule, TableModule, TagModule],
  templateUrl: './tab-ficha-psicologica.html',
})
export class TabFichaPsicologicaComponent implements OnInit, OnChanges {
  private fb = inject(FormBuilder);
  private fichaService = inject(FichaPsicologicaService);

  // Paciente cuya ficha se edita; si cambia, ngOnChanges recarga todo
  @Input({ required: true }) pacienteId!: number;

  readonly opcionesViveCon = OPCIONES_VIVE_CON;
  readonly opcionesRelacion = OPCIONES_RELACION;
  readonly opcionesSiNo = OPCIONES_SI_NO;
  readonly catalogoRasgos = CATALOGO_RASGOS;
  readonly catalogoTipoHabito = CATALOGO_TIPO_HABITO;
  readonly catalogoHabito = CATALOGO_HABITO;
  readonly controlesRelacion = CONTROLES_RELACION;
  readonly controlesRiesgo = CONTROLES_RIESGO;

  // Formulario principal sin validadores: el requisito solo exige campos obligatorios en Hábitos
  readonly fichaForm = this.fb.nonNullable.group({
    viveCon: '',
    religion: '',
    relacionMama: '',
    relacionHermanos: '',
    relacionEsposo: '',
    violenciaIntrafamiliar: '',
    relacionPapa: '',
    relacionPadres: '',
    relacionHijos: '',
    abusoSustancias: '',
    rasgosPersonalidad: '',
  });

  // Mini-formulario para agregar un hábito; nonNullable evita los "string | null" y los "!"
  readonly habitoForm = this.fb.nonNullable.group({
    tipoHabito: ['', Validators.required],
    habito: ['', Validators.required],
    tiempoConsumo: ['', Validators.required],
    frecuenciaConsumo: ['', Validators.required],
  });

  // Hasta el primer intento de agregar no se muestran errores en campos intactos
  intentoEnvioHabito = signal(false);

  // Copia local de los hábitos del paciente; se vuelve a leer del servicio tras cada cambio
  listaHabitos = signal<ReturnType<FichaPsicologicaService['obtenerHabitosPorPaciente']>>([]);

  guardando = signal(false);
  mensajeExito = signal<string | null>(null);

  ngOnInit(): void {
    this.cargarDatos();
  }

  ngOnChanges(): void {
    this.cargarDatos();
  }

  // Carga la ficha guardada (o deja el formulario en blanco) y la lista de hábitos
  private cargarDatos(): void {
    if (!this.pacienteId) return;

    const ficha = this.fichaService.obtenerFichaPorPaciente(this.pacienteId);
    if (ficha) {
      this.fichaForm.patchValue(ficha);
    } else {
      this.fichaForm.reset();
    }

    this.refrescarHabitos();
  }

  // Un solo punto para releer los hábitos, así ningún método olvida actualizar la lista
  private refrescarHabitos(): void {
    this.listaHabitos.set(this.fichaService.obtenerHabitosPorPaciente(this.pacienteId));
  }

  // Un campo del formulario de hábitos se marca inválido solo después de tocarlo o de intentar agregar
  campoInvalido(controlName: string): boolean {
    const control = this.habitoForm.get(controlName);
    return !!control && control.invalid && (control.touched || this.intentoEnvioHabito());
  }

  // Los hábitos se guardan al instante en el servicio, sin esperar al botón "Guardar ficha"
  agregarHabito(): void {
    this.intentoEnvioHabito.set(true);

    if (this.habitoForm.invalid) return;

    this.fichaService.agregarHabito({
      pacienteId: this.pacienteId,
      ...this.habitoForm.getRawValue(),
    });

    this.refrescarHabitos();
    this.habitoForm.reset();
    this.intentoEnvioHabito.set(false);
  }

  // También es inmediato y sin confirmación
  eliminarHabito(id: number): void {
    this.fichaService.eliminarHabito(id);
    this.refrescarHabitos();
  }

  guardar(): void {
    this.guardando.set(true);

    // Solo guarda los datos de la ficha; los hábitos ya se persistieron al agregarlos
    const ficha: Omit<FichaPsicologica, 'actualizadoEn'> = {
      pacienteId: this.pacienteId,
      ...this.fichaForm.getRawValue(),
    };

    this.fichaService.guardarFicha(ficha);

    // El guardado es síncrono, por eso el estado "guardando" dura un instante
    this.guardando.set(false);
    this.mensajeExito.set('Ficha psicológica actualizada.');
    setTimeout(() => this.mensajeExito.set(null), 2500);
  }

  // Descarta los cambios no guardados recargando desde el último estado persistido
  cancelar(): void {
    this.cargarDatos();
  }

  // Vacía la ficha, a diferencia de cancelar que vuelve a lo guardado
  limpiar(): void {
    this.fichaForm.reset();
  }
}