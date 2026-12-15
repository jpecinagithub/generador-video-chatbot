# Plantilla mínima de calidad — motor Muse Video

Fijada por Jon el 2026-12-15. El template más bajo del generador debe tener
el estilo del vídeo de referencia «La llave del faro» (60 s, 1280×720,
animación 3D tipo película familiar) y crecer desde ahí. El render Canvas
con modelo de texto gratuito queda descartado como motor principal: no
alcanza ese nivel.

## Motor de la página web

Lo que se manda **a través de la página web** se genera con un modelo de
vídeo real: la función serverless `api/video.js` envuelve cada prompt con
esta biblia de estilo en el servidor y llama a Magic Hour (`ltx-2.5`,
texto a vídeo o imagen a vídeo, hasta 60 s, audio incluido). La clave va
solo en la variable `MAGIC_HOUR_API_KEY` de Vercel. Coste comprobado el
2026-12-15: 24 créditos/segundo a 480p en plan gratuito (posible marca de
agua), 48 a 720p y 72 a 1080p en planes de pago; saldo de Jon ese día:
764 créditos. La página muestra coste por duración y saldo en vivo, y
descarga el vídeo automáticamente al completarse.

Muse Video en el chat de la cuenta 2 queda como vía manual de máxima
calidad (clips de ~10 s cosidos hasta 60 s), no como motor de la página.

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
