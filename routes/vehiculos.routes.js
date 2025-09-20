// routes/vehiculos.routes.js
import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

/**
 * Invoca el SP con 9 parámetros posicionales:
 * CALL sp_crud_vehiculos(vehiculoId, marcaId, modeloId, anio, chasis, motor, nombre, activo, accion);
 */
async function callSP({
  vehiculoId = null,
  marcaId = null,
  modeloId = null,
  anio = null,
  chasis = null,
  motor = null,
  nombre = null,
  activo = null,
  accion // 'C' | 'U' | 'D' | 'R'
}) {
  const sql = 'CALL sp_crud_vehiculos(?, ?, ?, ?, ?, ?, ?, ?, ?)';
  const params = [vehiculoId, marcaId, modeloId, anio, chasis, motor, nombre, activo, accion];
  const [rows] = await pool.query(sql, params);
  // mysql2 con CALL retorna: [ [resultset], [metadata] ]
  return rows?.[0] ?? null;
}

/** (1) Crear vehículo */
router.post('/', async (req, res) => {
  try {
    const { marcaId, modeloId, anio, chasis, motor, nombre, activo = 1 } = req.body || {};
    if (!marcaId || !modeloId || !anio) {
      return res.status(400).json({ message: 'marcaId, modeloId y anio son requeridos.' });
    }

    const result = await callSP({
      vehiculoId: null, marcaId, modeloId, anio,
      chasis: chasis ?? null, motor: motor ?? null, nombre: nombre ?? null,
      activo, accion: 'C'
    });

    if (result && result.length) return res.status(201).json({ message: 'Creado', data: result[0] });
    return res.status(201).json({ message: 'Creado (sin retorno de datos)' });
  } catch (err) {
    console.error('POST /vehiculos error:', err);
    return res.status(500).json({ message: 'Error creando vehículo', error: String(err?.message || err) });
  }
});

/** (2) Actualizar vehículo */
router.put('/:id', async (req, res) => {
  try {
    const vehiculoId = Number(req.params.id);
    if (!vehiculoId) return res.status(400).json({ message: 'Id inválido' });

    const { marcaId, modeloId, anio, chasis, motor, nombre, activo = 1 } = req.body || {};

    const result = await callSP({
      vehiculoId,
      marcaId: marcaId ?? null,
      modeloId: modeloId ?? null,
      anio: anio ?? null,
      chasis: chasis ?? null,
      motor: motor ?? null,
      nombre: nombre ?? null,
      activo: activo ?? null,
      accion: 'U'
    });

    if (result && result.length) return res.status(200).json({ message: 'Actualizado', data: result[0] });
    return res.sendStatus(204);
  } catch (err) {
    console.error('PUT /vehiculos/:id error:', err);
    return res.status(500).json({ message: 'Error actualizando vehículo', error: String(err?.message || err) });
  }
});

/** (3) Eliminar (activo=0) */
router.delete('/:id', async (req, res) => {
  try {
    const vehiculoId = Number(req.params.id);
    if (!vehiculoId) return res.status(400).json({ message: 'Id inválido' });

    await callSP({
      vehiculoId,
      marcaId: null, modeloId: null, anio: null,
      chasis: null, motor: null, nombre: null,
      activo: null, accion: 'D'
    });

    return res.sendStatus(204);
  } catch (err) {
    console.error('DELETE /vehiculos/:id error:', err);
    return res.status(500).json({ message: 'Error eliminando vehículo', error: String(err?.message || err) });
  }
});

/** (4) Buscar por Id */
router.get('/:id', async (req, res) => {
  try {
    const vehiculoId = Number(req.params.id);
    if (!vehiculoId) return res.status(400).json({ message: 'Id inválido' });

    const result = await callSP({
      vehiculoId,
      marcaId: null, modeloId: null, anio: null,
      chasis: null, motor: null, nombre: null,
      activo: null, accion: 'R'
    });

    const data = result?.[0] ?? null;
    if (!data) return res.status(404).json({ message: 'No encontrado' });

    return res.json(data);
  } catch (err) {
    console.error('GET /vehiculos/:id error:', err);
    return res.status(500).json({ message: 'Error buscando vehículo', error: String(err?.message || err) });
  }
});

export default router;
