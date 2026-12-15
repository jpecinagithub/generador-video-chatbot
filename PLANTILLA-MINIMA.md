# Plantilla mínima de calidad — motor Muse Video

Fijada por Jon el 2026-12-15. El template más bajo del generador debe tener
el estilo del vídeo de referencia «La llave del faro» (60 s, 1280×720,
animación 3D tipo película familiar) y crecer desde ahí. El render Canvas
con modelo de texto gratuito queda descartado como motor principal: no
alcanza ese nivel.

## Motor de la página web

Lo que se manda **a través de la página web** lo produce solo Muse:
la página deja el prompt en la cola de producción (`server/queue.mjs`
en el Oracle de Jon, ruta `/video-jobs/`), el workspace de la cuenta 2
recoge el trabajo en su ronda programada, genera los clips con la
producción de vídeo de Muse aplicando esta biblia de estilo, los cose
hasta la duración pedida y sube el MP4 terminado a la cola; la página
lo descarga automáticamente. Ningún servicio externo de vídeo.
Detalle del bucle en `server/WORKER.md` y despliegue en
`server/DEPLOY.md`.

## Biblia de estilo (mínimo)

- Animación 3D de película familiar: personajes con volumen, caras
  expresivas, manos creíbles, pelo y ropa con textura, materiales suaves.
- Cámara cinematográfica siempre en movimiento: travelling, grúa, paneo
  con parallax real; nunca plano fijo de postal.
- Luz con dirección y evolución: hora dorada → atardecer → hora azul →
  noche, con fuentes prácticas (faros, ventanas, luna) y sombras suaves.
- Continuidad de personajes: cada uno con color dominante, vestuario y
  objeto/bicicleta fijos en todos los clips; se repite la descripción
  completa en cada prompt de clip.
- Composición con profundidad: primer término, sujeto y fondo legibles;
  paleta cálida contra azules fríos.
- Sonido: música orquestal ligera de aventura y ambiente, sin diálogo
  salvo que el guion lo pida.

## Flujo de producción por vídeo

1. Jon da el prompt (idea, personajes, tono, texto final si lo hay) y,
   si quiere, imágenes de referencia de caras/personajes.
2. Desglose en 6 escenas de ~10 s con arco completo: planteamiento,
   obstáculo, escalada, clímax y cierre con el texto final si lo hay.
3. Un clip por escena, misma biblia de estilo y descripciones de
   personaje en cada prompt; continuidad con el clip anterior cuando
   la herramienta lo permite.
4. Revisión de fotogramas de cada clip antes de coser; si un clip rompe
   personajes o calidad, se regenera ese clip, no se acepta.
5. Cosido con FFmpeg a 1280×720, audio conservado, fundidos cortos si
   el corte lo pide; verificación de duración y fotogramas del máster.
6. Entrega del MP4 en el chat para descargar. Nada se da por bueno sin
   ver fotogramas del resultado final.

## Primera prueba disponible

El guion «La llave del faro» (60 s, 6 escenas, Lúa/Marco/Nerea/Bruno)
ya existe y es la referencia de estilo: sirve como primera producción
de la plantilla o como patrón para cualquier prompt nuevo.

## Consistencia de personaje (requisito principal, fijado por Jon 2026-12-15)

La consistencia manda sobre todo lo demás: duración de clip, número de
secciones y velocidad. Si el personaje cambia entre clips, el vídeo está
mal aunque cada clip sea bueno. En la prueba del montañero (60 s, 6 clips)
salieron seis personajes parecidos pero no el mismo, y Jon lo rechazó:
«eso mata la composición».

Protocolo obligatorio de producción:

1. **Hoja de personaje primero.** Antes de generar ningún clip, crear la
   imagen de referencia del personaje en el estilo de la plantilla
   (desde la foto del usuario si la hay): cara frontal y tres cuartos,
   peinado, rasgos, ropa y colores fijos. Esa imagen es la identidad.
2. **La misma referencia en todos los clips.** Cada clip se genera
   pasándole la hoja de personaje como imagen de referencia, nunca solo
   la descripción de texto. Si la herramienta admite varias referencias,
   añadir también el último fotograma del clip anterior.
3. **Encadenar fotogramas.** Extraer el último fotograma de cada clip y
   usarlo como referencia de continuidad del siguiente (misma ropa,
   misma luz, misma posición cuando la escena continúa).
4. **Verificación contra la hoja.** Revisar fotogramas de cada clip
   comparándolos con la hoja de personaje: misma cara, mismo pelo,
   misma ropa. Si un clip se desvía, se regenera ese clip; no se cose
   un clip inconsistente.
5. **Clips más cortos si hace falta.** Partir en secciones de 5 s o
   menos cuando eso ayude a mantener identidad y continuidad. El número
   de secciones lo decide la consistencia, no al revés.
