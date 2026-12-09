import { Component, Input } from '@angular/core';

@Component({
    selector: 'app-tabla-skeleton',
    standalone: true,
    imports: [],
    templateUrl: './tabla-skeleton.html',
    styleUrl: './tabla-skeleton.scss',
})
export class TablaSkeletonComponent {
    @Input() filas = 5;
    @Input() columnas = 4;

    get filasArray(): number[] {
        return Array.from({ length: this.filas });
    }
    get columnasArray(): number[] {
        return Array.from({ length: this.columnas });
    }
}