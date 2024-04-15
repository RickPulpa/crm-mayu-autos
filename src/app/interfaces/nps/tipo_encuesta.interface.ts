import {TipoEncuestaSubType} from '../nps/tipo_encuesta_subtype.interface'

export interface TipoEncuesta {
    id: number,
    name: string,
    subtypes: Array<TipoEncuestaSubType>
}  