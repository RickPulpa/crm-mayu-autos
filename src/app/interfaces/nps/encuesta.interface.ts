export interface Encuesta {
    id: number,
    name: string,
    name_server: string,
    type: number,
    sub_type: number,
    dias_disponible: number,
    url: string,
    created_time: Date,
    created_by: number,
    exoneracion: boolean
}  