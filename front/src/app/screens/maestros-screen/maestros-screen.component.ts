import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { FacadeService } from 'src/app/services/facade.service';
import { MaestrosService } from 'src/app/services/maestros.service';

@Component({
  selector: 'app-maestros-screen',
  templateUrl: './maestros-screen.component.html',
  styleUrls: ['./maestros-screen.component.scss']
})
export class MaestrosScreenComponent implements OnInit, AfterViewInit {

  public name_user: string = "";
  public rol: string = "";
  public token: string = "";
  public lista_maestros: any[] = [];

  //Para la tabla
  displayedColumns: string[] = ['id_trabajador', 'nombre', 'email', 'fecha_nacimiento', 'telefono', 'rfc', 'cubiculo', 'area_investigacion', 'editar', 'eliminar'];
  dataSource = new MatTableDataSource<DatosUsuario>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    public facadeService: FacadeService,
    public maestrosService: MaestrosService,
    private router: Router,
  ) { }

  ngOnInit(): void {
    this.name_user = this.facadeService.getUserCompleteName();
    this.rol = this.facadeService.getUserGroup();
    
    //Validar que haya inicio de sesión
    this.token = this.facadeService.getSessionToken();
    if (this.token == "") {
      this.router.navigate(["/"]);
    }
    
    //Obtener maestros
    this.obtenerMaestros();
  }

  ngAfterViewInit() {
    // Conecta el paginador Y el sort al dataSource
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  // Consumimos el servicio para obtener los maestros
  public obtenerMaestros() {
    this.maestrosService.obtenerListaMaestros().subscribe(
      (response) => {
        this.lista_maestros = response;
        
        if (this.lista_maestros.length > 0) {
          //Agregar datos del nombre e email
          this.lista_maestros.forEach(usuario => {
            usuario.first_name = usuario.user.first_name;
            usuario.last_name = usuario.user.last_name;
            usuario.email = usuario.user.email;
          });

          // Configurar el sort antes de asignar datos
          this.dataSource.sortingDataAccessor = (item: DatosUsuario, property: string) => {
            switch (property) {
              case 'nombre': 
                return `${item.first_name} ${item.last_name}`.toLowerCase();
              case 'id_trabajador':
                return Number(item.id_trabajador);
              case 'area_investigacion':
                // aqui se ordena numéricamente; si es string, alfabéticamente
                return typeof item.area_investigacion === 'number' 
                  ? item.area_investigacion 
                  : String(item.area_investigacion).toLowerCase();
              case 'cubiculo':
                // Ordenar cubículos considerando números y letras (A-101, B-204, etc.)
                const cubiculo = String(item.cubiculo);
                // Separar letra de número para ordenar correctamente
                const match = cubiculo.match(/^([A-Za-z]+)-?(\d+)$/);
                if (match) {
                  return match[1].toLowerCase() + match[2].padStart(10, '0');
                }
                return cubiculo.toLowerCase();
              case 'fecha_nacimiento':
                return new Date(item.fecha_nacimiento).getTime();
              case 'telefono':
                return String(item.telefono);
              default: {
                const value = item[property as keyof DatosUsuario];
                return typeof value === 'string' ? value.toLowerCase() : value;
              }
            }
          };

          // Configurar filtro
          this.dataSource.filterPredicate = (data: DatosUsuario, filter: string) => {
            const dataStr = (
              data.id_trabajador +
              data.first_name +
              data.last_name +
              data.email +
              data.rfc +
              data.cubiculo +
              data.area_investigacion
            ).toLowerCase();
            return dataStr.includes(filter.trim());
          };

          // Asignar datos
          this.dataSource.data = this.lista_maestros as DatosUsuario[];

          // Reasignar paginator y sort después de cargar datos
          // El setTimeout asegura que se ejecute después del render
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
        console.error("Error al obtener la lista de maestros: ", error);
        alert("No se pudo obtener la lista de maestros");
      }
    );
  }

  //Funcion para aplicar el filtro
  public applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  public goEditar(idUser: number) {
    this.router.navigate(["registro-usuarios/maestros/" + idUser]);
  }

  public delete(idUser: number) {
    // Implementar lógica de eliminación
  }

}

//Esto va fuera de la llave que cierra la clase
export interface DatosUsuario {
  id: number,
  id_trabajador: number;
  first_name: string;
  last_name: string;
  email: string;
  fecha_nacimiento: string,
  telefono: string,
  rfc: string,
  cubiculo: string,
  area_investigacion: number,
}