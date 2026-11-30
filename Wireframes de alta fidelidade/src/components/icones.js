/**
 * Um ícone por conceito, em todas as telas (A13, A14, H7).
 * O coração é reservado para favoritos.
 */
import { Cat, Dog, HandHelping, Mars, PawPrint, Ruler, Smile, Stethoscope, Venus } from "lucide-react";

export const IconePorte = Ruler;
export const IconeTemperamento = Smile;
export const IconeAjudar = HandHelping;
export const IconeEspeciais = Stethoscope;
export const IconeEspecie = PawPrint;

const ESPECIE = { Cachorro: Dog, Gato: Cat };
const SEXO = { Macho: Mars, Fêmea: Venus };

export const iconeDaEspecie = (especie) => ESPECIE[especie] ?? PawPrint;
/** Sempre acompanhado do texto "Macho"/"Fêmea". */
export const iconeDoSexo = (sexo) => SEXO[sexo] ?? PawPrint;
