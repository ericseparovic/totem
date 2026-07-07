# Tótem “Misión Contact Center”

Aplicación estática creada únicamente con HTML, CSS y JavaScript para usar en un tótem táctil durante un evento.

## Características

- Funciona sin Internet, backend ni base de datos.
- Puede abrirse directamente desde `index.html`.
- Flujo completo: bienvenida, datos del participante, llamada entrante, trivia y resultado final con feedback.
- Solicita únicamente el nombre del participante.
- La llamada entrante no se pierde: permanece en pantalla con mensajes de espera hasta que el participante toque **Atender llamada**.
- Incluye 10 preguntas basadas en una simulación de llamada con el cliente.
- Puntaje de 0 a 100 con respuestas correctas, parcialmente correctas e incorrectas.
- Asigna perfiles finales: Agente Experto, Agente Empático, Agente Resolutivo o Agente en Entrenamiento.
- Guarda participaciones en `localStorage` del navegador.
- Exporta resultados a CSV y respaldo JSON.
- Incluye panel administrador con estadísticas básicas.
- Reinicia automáticamente al finalizar o por inactividad durante el juego.
- Diseño responsive para tótem vertical, pantalla horizontal, tablet y PC.

## Cómo usar

1. Abrir `index.html` con Google Chrome o Microsoft Edge.
2. Presionar **Comenzar**.
3. Completar el nombre del participante.
4. Atender la llamada y responder las 10 situaciones de atención.
5. Al finalizar el evento, entrar en **Administración**.
6. Usar el PIN `2026`.
7. Presionar **Exportar CSV**.

También se puede abrir Administración con `Ctrl + Shift + E`.

## Modo pantalla completa

En Chrome o Edge, presionar `F11`.

Para salir de pantalla completa, volver a presionar `F11`.

## Importante sobre los datos

Los datos se almacenan solamente en el navegador y equipo donde se usa la aplicación.

No se debe:

- borrar los datos del navegador;
- usar modo incógnito;
- cambiar de navegador durante el evento;
- limpiar el almacenamiento del sitio antes de exportar.

Se recomienda exportar el CSV varias veces durante el evento y una vez más al finalizar.

## Panel administrador

El panel permite:

- ver cantidad de participantes;
- ver puntaje promedio;
- ver perfil más obtenido;
- ver duración media;
- exportar CSV;
- exportar respaldo JSON;
- borrar participaciones del evento.

Para borrar datos, la aplicación pide escribir `BORRAR`.

## Cambiar PIN

Abrir `app.js` y modificar:

```js
const ADMIN_PIN = '2026';
```

## Personalizar preguntas

Las preguntas están en el arreglo `questions` dentro de `app.js`.

Cada pregunta permite:

- `category`: categoría visible.
- `customerLine`: frase del cliente dentro de la llamada simulada.
- `text`: enunciado.
- `answers`: opciones.
- `points`: 10 para correcta, 5 para parcial, 0 para incorrecta.
- `feedback`: explicación que aparece en el resultado final.

## Personalizar perfiles

Los perfiles están en el objeto `profiles` dentro de `app.js`.

La asignación actual es:

- 86% o más: Agente Experto.
- Menos de 55%: Agente en Entrenamiento.
- Resultado medio/alto con más foco en resolución: Agente Resolutivo.
- Resultado medio/alto con más foco en empatía/comunicación: Agente Empático.
