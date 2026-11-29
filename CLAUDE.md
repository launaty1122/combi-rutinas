# Combi Rutinas: reglas para trabajar en esta app

## Regla principal: todo juega con todo
Cada función nueva tiene que integrarse con lo que ya existe. No puede quedar como una isla.

Antes de agregar o cambiar algo:
1. **¿Ya existe algo parecido?** Busca en el código, aunque esté a medias. Si existe, extiéndelo; no hagas una versión paralela.
2. **¿Con qué se conecta?** Revisa alacena, mercado (lista, sugerencias, "cocinaré esta semana", mínimos), recetas, diario, comidas guardadas, alimentos propios, metas y progreso.
3. **Analiza y reporta** en cada entrega:
   - incoherencias entre funciones
   - funciones que se solapan
   - funciones que causan errores
   - funciones que sobran porque ya están en otro lugar
4. **Reusa las mismas piezas:** `BuscarAlimento`, `SelectorCantidad`, `Hoja`, `Contador`, el aviso con "Deshacer", y los mismos botones, colores y palabras.
5. **Todo se puede editar y borrar a mano**, sin IA.

## Forma de trabajo
- Habla en español y con palabras simples: Lau está aprendiendo.
- Haz commits pequeños, solo con `npm test` y `npm run build` en verde. Publicar (push a GitHub Pages) está aprobado.
- Si a la base le falta un alimento, arregla la categoría completa, no solo ese alimento.
