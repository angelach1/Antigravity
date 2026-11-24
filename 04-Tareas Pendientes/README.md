# Gestor de Tareas Pendientes (TaskFlow Pro) — Angular + TypeScript + Tailwind CSS

Aplicación web de gestión de tareas pendientes desarrollada siguiendo todas las especificaciones de [AGENTS.md](./AGENTS.md).

## Características implementadas

- **Lista de tareas**: Visualización clara con título, área/proyecto, fecha límite, prioridad, estado y progreso de subtareas.
- **Botón y barra rápida para agregar tarea**:
  - **Creación rápida en 1 paso**: Formulario superior para escribir el título, elegir prioridad y agregar la tarea pulsando `Enter` o **«Agregar tarea»**.
  - **Modal avanzado**: Botón **«Nueva tarea avanzada»** para definir descripción, proyecto, fecha, hora y duración.
- **Checkbox para marcar como completada**: Control accesible (`role="checkbox"`) en cada fila y en las subtareas con tachado dinámico y actualización automática de métricas.
- **Botón para eliminar tarea**:
  - Eliminación individual directa desde cada fila de la lista o desde el panel lateral de detalle.
  - Opción **«Deshacer»** inmediata en el banner de notificación tras eliminar una tarea.
  - Botón **«Limpiar completadas»** para vaciar de una vez las tareas finalizadas.
- **Filtro para mostrar Todas, Pendientes, En curso o Completadas**: Pestañas con contadores reactivos en tiempo real, más filtro por prioridad, área y buscador instantáneo.
- **Persistencia de datos en `localStorage` verificada**:
  - Guardado reactivo automático mediante Angular `effect()` en la clave `taskflow_pro_tasks_v1`.
  - Soporte para lista vacía (`[]`) sin sobrescribir con datos de demostración al recargar la página.
  - Sanitización de datos al leer de `localStorage` y sincronización en vivo entre pestañas mediante el evento `storage`.
- **Responsive Design y Feedback Visual**:
  - Diseño adaptable a móvil, tablet y escritorio con Tailwind CSS.
  - Notificaciones visuales (*toast/banner*) al agregar, completar, editar, eliminar o restaurar tareas.

---

## Arquitectura y Documentación del Proceso

1. **Modelado de dominio (`src/app/models/task.model.ts`)**:
   - Definición de tipos estrictos (`TaskItem`, `Subtask`, `TaskPriority`, `TaskStatus`, `FeedbackNotice`, `UserSettings`).
2. **Estado reactivo y persistencia (`src/app/state/task-store.ts`)**:
   - Implementación con Angular Signals (`signal`, `computed`, `effect`).
   - Corrección y blindaje de `loadTasks()` y `persistTasksToStorage()` para garantizar que cualquier cambio (incluyendo eliminar todas las tareas) persista fielmente en `localStorage`.
3. **Interfaz del Gestor de Tareas (`src/app/screens/dashboard.ts`)**:
   - Componente standalone con `ChangeDetectionStrategy.OnPush`, formularios reactivos (`ReactiveFormsModule`), filtros por estado y feedback visual con opción de deshacer.

---

## Cómo ponerlo en funcionamiento

1. **Instalar dependencias** (si es la primera vez):
   ```bash
   npm install
   ```
2. **Arrancar el servidor de desarrollo**:
   ```bash
   npm run dev
   ```
3. **Abrir en el navegador**:
   Visita `http://localhost:3000`
