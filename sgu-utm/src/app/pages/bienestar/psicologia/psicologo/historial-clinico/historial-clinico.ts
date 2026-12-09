import { Component, computed, inject, signal } from '@angular/core';

import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';

import { PacientesService } from '../shared/services/pacientes.service';
import { AntecedentesService } from '../shared/services/antecedentes.service';
import { SignosVitalesService } from '../shared/services/signos-vitales.service';
import { RegistrosClinicosService } from '../shared/services/registros-clinicos.service';
import { ModalRegistroDetalleComponent } from './components/modal-registro-detalle/modal-registro-detalle';

import { RegistroClinico } from '../shared/models/registro-clinico.model';
import { Paciente } from '../shared/models/paciente.model';

@Component({
  selector: 'app-historial-clinico',
  standalone: true,
  imports: [
    FormsModule,
    ButtonModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    TableModule,
    TagModule,
    ModalRegistroDetalleComponent,
  ],
  templateUrl: './historial-clinico.html',
})
export class HistorialClinico {
  // Cada servicio expone un tipo de dato clínico; el componente solo los orquesta
  private readonly pacientesService = inject(PacientesService);
  private readonly antecedentesService = inject(AntecedentesService);
  private readonly signosVitalesService = inject(SignosVitalesService);
  private readonly registrosService = inject(RegistrosClinicosService);

  // --- Estado de la búsqueda ---

  // Texto actual del campo de búsqueda
  terminoBusqueda = signal('');

  // Sin uso en la plantilla ni en la clase, candidato a eliminar
  buscando = signal(false);

  // Indica si el panel de resultados debe mostrarse
  mostrarResultados = signal(false);

  // Verdadero cuando se buscó y no hubo ninguna coincidencia
  sinResultados = signal(false);

  // Pacientes que coinciden con el término buscado
  resultadosBusqueda = signal<Paciente[]>([]);

  // --- Paciente seleccionado ---

  // Se guarda solo el id para leer siempre el paciente actualizado desde el servicio
  pacienteId = signal<number | null>(null);

  // Registro clínico abierto en el modal de detalle (null = modal cerrado)
  registroSeleccionado = signal<RegistroClinico | null>(null);

  // --- Datos derivados del paciente seleccionado ---

  // Ficha del paciente; null cuando no hay selección
  paciente = computed(() => {
    const id = this.pacienteId();

    return id ? this.pacientesService.obtenerPorId(id) : null;
  });

  antecedentes = computed(() => {
    const id = this.pacienteId();

    return id ? this.antecedentesService.obtenerPorPaciente(id) : [];
  });

  // Más recientes primero; las fechas ISO se ordenan bien como texto
  vitales = computed(() => {
    const id = this.pacienteId();

    if (!id) {
      return [];
    }

    // Se copia el arreglo para no mutar el del servicio al ordenar
    return [...this.signosVitalesService.obtenerPorPaciente(id)].sort((a, b) =>
      b.registradoEn.localeCompare(a.registradoEn),
    );
  });

  registros = computed(() => {
    const id = this.pacienteId();

    return id ? this.registrosService.obtenerPorPaciente(id) : [];
  });

  // --- Búsqueda ---

  // Se ejecuta en cada tecla: filtra en vivo sin necesidad de pulsar Enter
  buscarMientrasEscribe(termino: string): void {
    this.terminoBusqueda.set(termino);

    // Campo vacío: se limpia todo el estado de resultados
    if (!termino.trim()) {
      this.resultadosBusqueda.set([]);
      this.mostrarResultados.set(false);
      this.sinResultados.set(false);

      return;
    }

    // Si se edita el texto con un paciente abierto, se vuelve a la vista de búsqueda
    if (this.pacienteId() !== null) {
      this.pacienteId.set(null);
    }

    const resultados = this.pacientesService.buscar(termino);

    this.resultadosBusqueda.set(resultados);
    this.mostrarResultados.set(true);
    this.sinResultados.set(resultados.length === 0);
  }

  // Abre el historial del paciente elegido y cierra el panel de resultados
  seleccionarPaciente(paciente: Paciente): void {
    this.pacienteId.set(paciente.id);
    this.terminoBusqueda.set(paciente.nombre);
    this.resultadosBusqueda.set([]);
    this.mostrarResultados.set(false);
    this.sinResultados.set(false);
  }

  // Búsqueda explícita con Enter: decide según cuántos pacientes coinciden
  buscar(): void {
    const termino = this.terminoBusqueda().trim();

    if (!termino) {
      return;
    }

    const resultados = this.pacientesService.buscar(termino);

    // Una sola coincidencia: se abre directo el historial
    if (resultados.length === 1) {
      this.seleccionarPaciente(resultados[0]);

      return;
    }

    // Varias coincidencias: se deja elegir al usuario
    if (resultados.length > 1) {
      this.resultadosBusqueda.set(resultados);
      this.mostrarResultados.set(true);
      this.sinResultados.set(false);

      return;
    }

    // Ninguna coincidencia: se muestra el aviso de sin resultados
    this.pacienteId.set(null);
    this.resultadosBusqueda.set([]);
    this.mostrarResultados.set(false);
    this.sinResultados.set(true);
  }

  // Vuelve al estado inicial de la pantalla
  nuevaBusqueda(): void {
    this.terminoBusqueda.set('');
    this.pacienteId.set(null);
    this.resultadosBusqueda.set([]);
    this.mostrarResultados.set(false);
    this.sinResultados.set(false);
    this.registroSeleccionado.set(null);
  }

  // --- Presentación ---

  // Convierte "2026-11-11T..." a "11/11/2026" sin pasar por Date para evitar desfases de zona horaria
  formatearFecha(iso: string): string {
    const [anio, mes, dia] = iso.split('T')[0].split('-');

    return `${dia}/${mes}/${anio}`;
  }

  // --- Modal de detalle ---

  verDetalle(registro: RegistroClinico): void {
    this.registroSeleccionado.set(registro);
  }

  cerrarDetalle(): void {
    this.registroSeleccionado.set(null);
  }
}