# Búho Focus

![Búho Focus: pomodoro con mascota, con el búho dentro del temporizador y las demás mascotas abajo](docs/banner.png)

**Búho Focus** es un temporizador Pomodoro con mascota para estudiar o trabajar
por bloques de tiempo con pausas sanas. Tu mascota te acompaña mientras te
concentras, te avisa cuando toca descansar y te propone qué hacer en cada pausa.

Funciona en el celular, la tablet y la PC con solo abrir un enlace. Se puede
instalar como app y funciona sin internet.

> **Pruébala:** <https://gerardohmx.github.io/app-focus/>
>
> **Página de presentación:** <https://gerardohmx.github.io/app-focus/conoce/>

---

## ¿Cómo funciona?

### 1. Elige tu mascota y escribe tu nombre

La primera vez te pide tu nombre (hasta 12 letras) y una mascota. Cada mascota
trae su escenario, sus colores y su música:

| Mascota | Ambiente | Música |
|---|---|---|
| Búho | Noche estrellada | Música chill |
| Ballena | Océano de día | Spa relajante |
| Capibara | Aguas termales | Spa relajante |
| Robot | Digital / neón | Soft house |
| Niño | Biblioteca | Pop alegre |
| Niña | Biblioteca (rosa) | Lofi para estudiar |
| Castor | Río del bosque | Piano tranquilo |
| Gato | Azotea de noche | Lofi para estudiar |

También puedes elegir **Solo reloj**: sin mascota, con un reloj que se va
vaciando y el color de fondo que quieras.

Los ojos de tu mascota siguen el cursor o el dedo.

En **Estilo del reloj** (botón «Estilo» en el inicio) eliges cómo se ve el tiempo: anillo, reloj, barra (tu
mascota avanza sobre ella a su manera: el gato cuelga la cola, el robot rueda,
la ballena nada…) o bloques; y los números: clásicos, modernos o retro.

La app funciona en **vertical y horizontal**, en **español e inglés**.

### 2. Elige cuánto tiempo

- **Tiempo definido:** 10, 15, 30, 45 o 60 minutos, u **Otro** para elegir
  cualquier tiempo (1 a 240 min).
- **Sesión de estudio:** dices cuántas horas vas a estudiar y la app arma los
  bloques de enfoque y las pausas con un método probado:
  - **Pomodoro clásico** (recomendado): 25 min de enfoque y 5 de pausa, con
    una pausa larga de 15 cada 4 bloques.
  - **Estudio profundo:** 50 / 10, con una pausa larga de 20 cada 3 bloques.
  - **Ciclo de 90 min:** 90 de enfoque y 20 de descanso.
  - **Personalizado:** tú eliges los minutos.

### 3. Toca «Empezar»

- Primero ves una **cuenta regresiva** de 5 segundos. Puedes cambiarla (de 1 a
  60 s), quitarla, saltarla con «Empezar ya» o cancelar.
- Una **campana** suena al empezar y al pausar. Para el cambio de bloque y el final
  eliges la **alarma**: campana, largo, sencillo, nítido, alegre o positivo.
- Puedes elegir si la **siguiente ronda** y las **pausas** empiezan solas.
- Dos **alarmas previas**, con un sonido distinto, avisan cuando faltan 10 y 5
  minutos para terminar la sesión. Puedes cambiar los minutos (de 1 a 60) o
  apagarlas.
- El tiempo **sigue contando aunque uses otras apps** o bloquees la pantalla.
- Puedes poner **música de fondo** (opcional): piano tranquilo, lofi, chill,
  soft house, pop alegre o spa. Se genera en el propio dispositivo.
- En cualquier momento puedes **pausar**, **terminar** o **volver a empezar
  desde el inicio**.
- El **modo mínimo** deja la pantalla en negro con solo el tiempo.

### 4. Pausas activas

En cada pausa tu mascota te avisa qué va a hacer y lo hace con una animación.
Las actividades salen al azar y no se repiten hasta usarlas todas: tomar agua,
estirarse, ir al baño, comer algo ligero, respirar, descansar la vista,
caminar, tomar aire, ordenar el escritorio y refrescarse.

### 5. Al terminar

La mascota celebra y puedes **elegir otro tiempo**, **repetir** el mismo o
**terminar**.

### 6. Tu progreso

- Tu mascota **sube de nivel** con los minutos que te enfocas y gana
  accesorios: bufanda (nivel 3), lentes (nivel 6) y birrete de graduación
  (nivel 10).
- Puedes ver tu enfoque por **día, semana, mes o año**, los bloques completados
  y tu **racha** de días seguidos. También tus mejores horas y un mapa del año.
- Si le pones **nombre a la actividad** (opcional), ves en qué invertiste tu
  tiempo.
- Puedes crear **proyectos con meta** de horas, por semana o en total, y ver a
  dónde va tu tiempo por proyecto o por actividad.
- Puedes ponerte una **meta diaria** (opcional).

### Ajustes

Cada opción tiene su propia pantalla, para que la pantalla principal quede
limpia:

- Tu nombre.
- Cuenta regresiva y alarmas antes de terminar.
- Meta diaria.
- Avisos: notificaciones, vibración (Android), continuar solo al siguiente
  bloque y mantener la pantalla encendida.
- Segundo plano.
- Sincronizar con Google (opcional).
- Instalar como app.
- Compartir la app.
- Borrar mis datos.

Tus datos se guardan **en cada dispositivo**. Si inicias sesión con Google, se
sincronizan entre tu celular, tu tablet y tu PC.

---

## Instalarla como app

- **iPhone / iPad (Safari):** botón Compartir → *Agregar a pantalla de inicio*.
- **Android (Chrome):** menú ⋮ → *Instalar app*.
- **PC (Chrome o Edge):** ícono de instalar en la barra de direcciones.

## Sobre el segundo plano

Una app web no puede programar alarmas en el sistema como una app nativa. Por
eso Búho Focus reproduce el tiempo como audio: tu música o, si no elegiste
ninguna, un audio silencioso. Cada tramo de audio termina justo en el cambio de
bloque, así la campana suena aunque estés en otra app.

- **Android y PC:** funciona bien en segundo plano y con la pantalla bloqueada.
- **iPhone:**
  - No cierres la app deslizándola hacia arriba.
  - Si el interruptor de silencio está activado, puede que no se oiga la campana.
  - iPhone no permite que una web vibre.
- Si el sistema llega a detener el audio, al volver a la app el tiempo y el
  progreso se ponen al día solos.

---

## Para desarrolladores

Está hecha con HTML, CSS y JavaScript, sin frameworks ni dependencias. Todos
los sonidos y la música se generan con código, así que no hay archivos de audio.

### Probarla en tu computadora

```bash
python3 -m http.server 8080
```

Abre <http://localhost:8080>. Para verla en el celular, conéctalo a la misma
red wifi y abre `http://IP-DE-TU-PC:8080`. Instalarla y usarla sin internet
requiere `https`, así que eso solo funciona ya publicada.

### Publicar con GitHub Pages

1. Sube el contenido de esta carpeta a la rama `main` de un repositorio público.
2. En **Settings → Pages**, elige **Deploy from a branch**, después **main** y
   **/ (root)**.
3. Cuando cambies algo, sube el número de `VERSION` en `sw.js` para que los
   dispositivos descarguen la versión nueva.

### Sincronización con Google (opcional)

1. Crea un proyecto en <https://console.firebase.google.com>.
2. Agrega una app web y pega su `firebaseConfig` en `firebase-config.js`.
3. En **Authentication**, activa el acceso con **Google** y agrega tu dominio
   (`gerardohmx.github.io`) en *Authorized domains*.
4. Crea una base de datos **Firestore** con estas reglas:

```
rules_version = '2';
service cloud_firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

El plan gratuito de Firebase (Spark) es suficiente.

### Estructura

```
index.html            página principal
styles.css            estilos, temas y animaciones
manifest.webmanifest  datos para instalarla como app
sw.js                 funcionamiento sin internet
firebase-config.js    configuración opcional de sincronización
js/app.js             pantallas y lógica del temporizador
js/audio.js           campana, alarma y audio en segundo plano
js/music.js           música generada en el dispositivo
js/mascots.js         mascotas, escenarios, accesorios y pausas activas
js/stats.js           resumen por día, semana, mes y año
js/projects.js        proyectos y sus metas
js/faces.js           formas de mostrar el avance y los números
js/i18n.js            textos en inglés
js/clock.js           vista Solo reloj y sus colores
js/plans.js           métodos de estudio y armado de sesiones
js/store.js           guardado local, estadísticas y niveles
js/sync.js            sincronización con Google (Firebase)
icons/                íconos de la app
conoce/               página de presentación; usa los módulos y estilos de la app
```

## Licencia

MIT. Consulta el archivo [LICENSE](LICENSE).
