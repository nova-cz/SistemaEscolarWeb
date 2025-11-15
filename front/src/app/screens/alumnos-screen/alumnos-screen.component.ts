import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { FacadeService } from 'src/app/services/facade.service';
import { AlumnosService } from 'src/app/services/alumnos.service';

@Component({
  selector: 'app-alumnos-screen',
  templateUrl: './alumnos-screen.component.html',
  styleUrls: ['./alumnos-screen.component.scss']
})
export class AlumnosScreenComponent implements OnInit, AfterViewInit {

  public name_user: string = "";
  public rol: string = "";
  public token: string = "";
  public lista_alumnos: any[] = [];

  // Para la tabla
  displayedColumns: string[] = ['matricula', 'nombre', 'email', 'fecha_nacimiento', 'edad', 'telefono', 'curp', 'rfc', 'ocupacion', 'editar', 'eliminar'];
  dataSource = new MatTableDataSource<DatosAlumno>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    public facadeService: FacadeService,
    public alumnosService: AlumnosService,
    private router: Router,
  ) { }

  ngOnInit(): void {
    this.name_user = this.facadeService.getUserCompleteName();
    this.rol = this.facadeService.getUserGroup();
    
    // Validar que haya inicio de sesión
    this.token = this.facadeService.getSessionToken();
    if (this.token == "") {
      this.router.navigate(["/"]);
    }
    
    // Obtener alumnos
    this.obtenerAlumnos();
  }

  ngAfterViewInit() {
    // Conecta el paginador y el sort al dataSource
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  // Obtener lista de alumnos
  public obtenerAlumnos() {
    this.alumnosService.obtenerListaAlumnos().subscribe(
      (response) => {
        this.lista_alumnos = response;
        console.log("Lista alumnos: ", this.lista_alumnos);
        
        if (this.lista_alumnos.length > 0) {
          // Agregar datos del nombre y email
          this.lista_alumnos.forEach(alumno => {
            alumno.first_name = alumno.user.first_name;
            alumno.last_name = alumno.user.last_name;
            alumno.email = alumno.user.email;
          });
          console.log("Alumnos procesados: ", this.lista_alumnos);

          // Predefinir el sort antes de asignar datos
          this.dataSource.sortingDataAccessor = (item: DatosAlumno, property: string) => {
            switch (property) {
              case 'nombre': 
                return `${item.first_name} ${item.last_name}`.toLowerCase();
              case 'matricula':
                return String(item.matricula);
              case 'edad':
                return Number(item.edad);
              case 'fecha_nacimiento':
                return new Date(item.fecha_nacimiento).getTime();
              case 'telefono':
                return String(item.telefono);
              default: {
                const value = item[property as keyof DatosAlumno];
                return typeof value === 'string' ? value.toLowerCase() : value;
              }
            }
          };

          // Configurar filtro
          this.dataSource.filterPredicate = (data: DatosAlumno, filter: string) => {
            const dataStr = (
              data.matricula +
              data.first_name +
              data.last_name +
              data.email +
              data.curp +
              data.rfc +
              data.ocupacion +
              data.telefono
            ).toLowerCase();
            return dataStr.includes(filter.trim());
          };

          // Asignar datos
          this.dataSource.data = this.lista_alumnos as DatosAlumno[];

          // Reasignar paginator y sort después de cargar datos
          setTimeout(() => {
            if (this.paginator) {
              this.dataSource.paginator = this.paginator;
            }
            if (this.sort) {
              this.dataSource.sort = this.sort;
            }
          }, 0);
        }
      }, (error) => {
        console.error("Error al obtener la lista de alumnos: ", error);
        alert("No se pudo obtener la lista de alumnos");
      }
    );
  }

  // Función para aplicar el filtro
  public applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  public goEditar(idUser: number) {
    this.router.navigate(["registro-usuarios/alumnos/" + idUser]);
  }

  public delete(idUser: number) {
    // Implementar lógica de eliminación
  }

}

// Interface para los datos de alumno
export interface DatosAlumno {
  id: number;
  matricula: string;
  first_name: string;
  last_name: string;
  email: string;
  fecha_nacimiento: string;
  edad: number;
  telefono: string;
  curp: string;
  rfc: string;
  ocupacion: string;
}