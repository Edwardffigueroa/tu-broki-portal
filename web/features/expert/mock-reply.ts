/** Pure mock replies for TuBroki Expert (demo). Keep prices aligned with catalog. */
export const EXPERT_MAX_INPUT = 500

function mentions(haystack: string, patterns: RegExp[]): boolean {
  return patterns.some((re) => re.test(haystack))
}

export function mockExpertReply(prompt: string): string {
  const lower = prompt.toLowerCase()

  if (
    mentions(lower, [/comisi[oó]n/, /ahorro/, /10\s*%/, /inmobiliaria/])
  ) {
    return 'En TuBroki no hay comisión porcentual. Por ejemplo, Publicación + atención son $499.000 COP una sola vez; Todo para arrendar $629.000 COP. En un canon de $2.000.000/mes, el modelo tradicional se va fácil a +$2.400.000 al año. Tú decides qué contratar.'
  }

  if (mentions(lower, [/te\s*cuida/, /p[oó]liza/, /\bsura\b/])) {
    return 'Te Cuida es administración mensual ($59.000/mes) + póliza SURA (la pagas directo a SURA). Si solo quieres cobertura, te oriento a la póliza vía aliado. ¿Tu inquilino ya está o aún estás buscando?'
  }

  if (mentions(lower, [/contrato/, /firma\s*digital/, /\bfirma\b/])) {
    return 'Contrato de arrendamiento + firma digital: $199.000 COP (plantillas TuBroki, 2 ajustes, PDF firmado). También va dentro de Todo para arrendar ($629.000). ¿Vivienda o comercial? ¿Hay deudor solidario?'
  }

  // Avoid bare "public" (false positives like "publicitario")
  if (mentions(lower, [/publicar/, /publicaci[oó]n/, /anuncio/, /portales?/])) {
    return 'Para visibilidad sin exclusividad: Publicación + atención a interesados ($499.000 COP) — anuncio estructurado, portales premium 4 meses y TuBroki filtra mensajes. Tú haces las visitas. ¿Quieres que te deje el checklist para dar de alta el inmueble en el portal?'
  }

  return 'Entendido. Con lo que me cuentas, te recomiendo mirar primero tu portafolio en Inmuebles y el catálogo en Servicios. Si quieres, dime ciudad, tipo de inmueble y si ya tienes inquilino — te armo un plan concreto con precios fijos.'
}
