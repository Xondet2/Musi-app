# 🎵 Music Player Web

Reproductor musical web con subida de archivos MP3 locales y búsqueda en iTunes API.

## 🚀 Características

- ✅ Subida de archivos MP3 locales con almacenamiento persistente
- ✅ Búsqueda y reproducción de previews de iTunes (30 segundos)
- ✅ Reproductor de audio completo con controles avanzados
- ✅ **Drag & Drop** para reordenar canciones en la playlist
- ✅ **Agregar y eliminar** canciones de la playlist
- ✅ **Marcar canciones como favoritas**
- ✅ **Shuffle (mezclar)** playlist aleatoriamente
- ✅ **Visualización de onda de audio** animada
- ✅ **Anillo de progreso circular** alrededor del artwork
- ✅ **Lista doblemente enlazada** en el backend para gestión eficiente
- ✅ Interfaz moderna inspirada en diseños profesionales
- ✅ Contador de canciones totales
- ✅ Persistencia de playlist en JSON

## 📋 Requisitos

- Python 3.8 o superior
- pip (gestor de paquetes de Python)

## 🔧 Instalación

1. **Instalar dependencias:**

\`\`\`bash
pip install -r requirements.txt
\`\`\`

2. **Ejecutar el servidor:**

\`\`\`bash
python app.py
\`\`\`

3. **Abrir en el navegador:**

\`\`\`
http://localhost:5000
\`\`\`

## 📁 Estructura del Proyecto

\`\`\`
music-player/
├── app.py                 # Servidor Flask con lista doblemente enlazada
├── requirements.txt       # Dependencias Python
├── playlist.json         # Persistencia de la playlist (se crea automáticamente)
├── uploads/              # Carpeta para archivos MP3 (se crea automáticamente)
├── static/
│   ├── css/
│   │   └── style.css     # Estilos modernos con gradientes
│   └── js/
│       └── player.js     # Lógica del reproductor con drag & drop
└── templates/
    └── index.html        # Interfaz principal
\`\`\`

## 🎮 Uso

### 🎵 Controles Principales

- **Play/Pause**: Reproducir o pausar la canción actual
- **Anterior/Siguiente**: Navegar entre canciones
- **Shuffle**: Mezclar la playlist aleatoriamente
- **Favorito**: Marcar la canción actual como favorita
- **Playlist**: Ver y gestionar todas las canciones
- **Buscar**: Buscar canciones en iTunes
- **Subir**: Agregar archivos MP3 locales
- **Más opciones**: Limpiar playlist, descargar, ver información

### 📤 Subir Archivos MP3

1. Haz clic en el botón de **subir** (flecha hacia arriba) en la parte inferior
2. Arrastra archivos MP3 o haz clic para seleccionar
3. Los archivos se guardarán en la carpeta `uploads/` y se agregarán a la playlist
4. Se persisten automáticamente en `playlist.json`

### 🔍 Buscar en iTunes

1. Haz clic en el botón de **búsqueda** (lupa) en la parte inferior
2. Escribe el nombre de una canción o artista
3. Haz clic en cualquier resultado para agregarlo a la playlist y reproducirlo
4. Las canciones de iTunes reproducen previews de 30 segundos

### 📋 Gestionar Playlist

1. Haz clic en el botón de **playlist** (lista) en los controles
2. **Arrastrar y soltar**: Mantén presionado el ícono de líneas y arrastra para reordenar
3. **Eliminar**: Haz clic en la X roja para eliminar una canción
4. **Favorito**: Haz clic en la estrella para marcar/desmarcar como favorita
5. **Reproducir**: Haz clic en cualquier canción para reproducirla
6. **Contador**: Ve el total de canciones en la parte superior del panel

### ⭐ Marcar Favoritos

- **Desde el reproductor**: Haz clic en el botón de corazón en la parte inferior
- **Desde la playlist**: Haz clic en la estrella junto a cada canción
- Las canciones favoritas se marcan con una estrella rosa brillante

### 🔀 Shuffle (Mezclar)

1. Haz clic en el botón de **shuffle** (flechas cruzadas) en los controles
2. La playlist se mezclará aleatoriamente
3. El botón se iluminará en rosa para indicar que está activo

### ⚙️ Más Opciones

Haz clic en el botón de **más** (tres puntos) para acceder a:
1. **Limpiar playlist**: Eliminar todas las canciones
2. **Descargar playlist**: Exportar la playlist como JSON
3. **Información de la canción**: Ver detalles de la canción actual

## 🛠️ Tecnologías

- **Backend:** Python + Flask
- **Estructura de Datos:** Lista Doblemente Enlazada (Doubly Linked List)
- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **API:** iTunes Search API
- **Audio:** HTML5 Audio API
- **Persistencia:** JSON file storage

## 🏗️ Arquitectura Backend

El backend utiliza una **lista doblemente enlazada** para gestionar la playlist de manera eficiente:

\`\`\`python
class Node:
    def __init__(self, data):
        self.data = data
        self.prev = None
        self.next = None

class DoublyLinkedList:
    - append(data): O(1) - Agregar al final
    - remove(song_id): O(n) - Eliminar por ID
    - move(song_id, new_position): O(n) - Reordenar
    - to_list(): O(n) - Convertir a lista
\`\`\`

**Ventajas:**
- Inserción y eliminación eficientes
- Navegación bidireccional
- Reordenamiento optimizado para drag & drop
- Persistencia automática en JSON

## 🎨 Diseño

El diseño está inspirado en reproductores musicales modernos con:
- **Gradiente púrpura oscuro** de fondo
- **Acentos en rosa, púrpura y azul**
- **Artwork circular** con anillo de progreso animado
- **Visualización de onda de audio** en tiempo real
- **Controles circulares** con efectos hover
- **Animaciones suaves** y transiciones fluidas
- **Diseño responsive** para móviles y tablets

### Personalización de Colores

Puedes modificar los colores en `static/css/style.css`:

\`\`\`css
:root {
  --bg-gradient-start: #2d1b4e;
  --bg-gradient-mid: #3d2463;
  --bg-gradient-end: #4a2d6e;
  --accent-pink: #ff1b8d;
  --accent-purple: #9d4edd;
  --accent-blue: #5b8def;
}
\`\`\`

## 📝 API Endpoints

### Canciones
- `GET /api/songs` - Listar todas las canciones
- `POST /api/songs/add` - Agregar canción (local o iTunes)
- `DELETE /api/songs/<song_id>` - Eliminar canción
- `POST /api/songs/reorder` - Reordenar canciones (drag & drop)
- `POST /api/songs/<song_id>/favorite` - Marcar/desmarcar favorito
- `POST /api/songs/shuffle` - Mezclar playlist

### Subida
- `POST /api/upload` - Subir archivo MP3

### Búsqueda
- `GET /api/itunes/search?q=<query>` - Buscar en iTunes

### Archivos
- `GET /uploads/<filename>` - Servir archivo MP3

## 🐛 Solución de Problemas

**El servidor no inicia:**
- Verifica que Python 3.8+ esté instalado: `python --version`
- Instala las dependencias: `pip install -r requirements.txt`

**No se pueden subir archivos:**
- Verifica que la carpeta `uploads/` tenga permisos de escritura
- Asegúrate de que los archivos sean formato MP3
- Tamaño máximo: 50MB

**La búsqueda de iTunes no funciona:**
- Verifica tu conexión a internet
- La API de iTunes puede tener límites de tasa

**El drag & drop no funciona:**
- Asegúrate de arrastrar desde el ícono de líneas (drag handle)
- Verifica que JavaScript esté habilitado en tu navegador

**La playlist no se guarda:**
- Verifica permisos de escritura en el directorio del proyecto
- El archivo `playlist.json` debe poder crearse/modificarse

**Las canciones de iTunes no se reproducen:**
- Algunas canciones pueden no tener preview disponible
- Verifica tu conexión a internet
- Los previews duran máximo 30 segundos (limitación de iTunes)

## 🚀 Características Avanzadas

### Drag & Drop
- Arrastra canciones para reordenarlas
- Indicador visual durante el arrastre
- Actualización automática en el backend

### Persistencia
- La playlist se guarda automáticamente en `playlist.json`
- Se carga al iniciar el servidor
- Incluye canciones locales y de iTunes

### Visualización
- Onda de audio animada con gradiente
- Anillo de progreso circular alrededor del artwork
- Barra de progreso horizontal sincronizada
- Tiempo transcurrido y restante

### Gestión de Estado
- Lista doblemente enlazada para operaciones eficientes
- Sincronización entre frontend y backend
- Actualización en tiempo real de la UI

## 📄 Licencia

Este proyecto es de código abierto y está disponible para uso personal y educativo.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor, abre un issue o pull request para sugerencias o mejoras.

---

**Desarrollado con ❤️ usando Python, Flask y JavaScript**
