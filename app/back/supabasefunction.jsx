import supabase from '../back/supabase'



/* -------------------- DEPARTAMENTOS -------------------- */
export async function getDepartamentos() {
  const { data, error } = await supabase
    .from('departamentos')
    .select('*')
  if (error) throw error
  return data
}

export async function createDepartamento({ nombre, ubicacion_fisica, responsable_area }) {
  const { data, error } = await supabase
    .from('departamentos')
    .insert([{ nombre, ubicacion_fisica, responsable_area }])
    .select()
  if (error) throw error
  return data[0]
}

export async function updateDepartamento(id, { nombre, ubicacion_fisica, responsable_area }) {
  const { data, error } = await supabase
    .from('departamentos')
    .update({ nombre, ubicacion_fisica, responsable_area })
    .eq('id_departamento', id)
    .select()
  if (error) throw error
  return data[0]
}

export async function deleteDepartamento(id) {
  const { data, error } = await supabase
    .from('departamentos')
    .delete()
    .eq('id_departamento', id)
  if (error) throw error
  return data
}

/* -------------------- PUESTOS -------------------- */
export async function getPuestos() {
  const { data, error } = await supabase
    .from('puestos')
    .select('*')
  if (error) throw error
  return data
}

export async function createPuesto({ nombre, nivel_riesgo, salario_minimo, salario_maximo }) {
  const { data, error } = await supabase
    .from('puestos')
    .insert([{ nombre, nivel_riesgo, salario_minimo, salario_maximo }])
    .select()
  if (error) throw error
  return data[0]
}

export async function updatePuesto(id, { nombre, nivel_riesgo, salario_minimo, salario_maximo }) {
  const { data, error } = await supabase
    .from('puestos')
    .update({ nombre, nivel_riesgo, salario_minimo, salario_maximo })
    .eq('id_puesto', id)
    .select()
  if (error) throw error
  return data[0]
}

export async function deletePuesto(id) {
  const { data, error } = await supabase
    .from('puestos')
    .delete()
    .eq('id_puesto', id)
  if (error) throw error
  return data
}

/* -------------------- NOMINAS -------------------- */
export async function getNominas() {
  const { data, error } = await supabase
    .from('nominas')
    .select('*')
  if (error) throw error
  return data
}

export async function createNomina({ periodo_inicio, periodo_fin, fecha_generacion, total_ingresos, total_deducciones, total_neto }) {
  const { data, error } = await supabase
    .from('nominas')
    .insert([{ periodo_inicio, periodo_fin, fecha_generacion, total_ingresos, total_deducciones, total_neto }])
    .select()
  if (error) throw error
  return data[0]
}

export async function updateNomina(id, { periodo_inicio, periodo_fin, fecha_generacion, total_ingresos, total_deducciones, total_neto }) {
  const { data, error } = await supabase
    .from('nominas')
    .update({ periodo_inicio, periodo_fin, fecha_generacion, total_ingresos, total_deducciones, total_neto })
    .eq('id_nomina', id)
    .select()
  if (error) throw error
  return data[0]
}

export async function deleteNomina(id) {
  const { data, error } = await supabase
    .from('nominas')
    .delete()
    .eq('id_nomina', id)
  if (error) throw error
  return data
}

/* -------------------- EMPLEADOS -------------------- */
export async function getEmpleados() {
  const { data, error } = await supabase
    .from('empleados')
    .select('*')
  if (error) throw error
  return data
}

export async function createEmpleado({ cedula, nombre, id_departamento, id_puesto, salario_mensual, id_nomina }) {
  const { data, error } = await supabase
    .from('empleados')
    .insert([{ cedula, nombre, id_departamento, id_puesto, salario_mensual, id_nomina }])
    .select()
    .single()  // <-- aquí agregamos .single()
  if (error) throw error
  return data
}

export async function updateEmpleado(id, { cedula, nombre, id_departamento, id_puesto, salario_mensual, id_nomina }) {
  const { data, error } = await supabase
    .from('empleados')
    .update({ cedula, nombre, id_departamento, id_puesto, salario_mensual, id_nomina })
    .eq('id_empleado', id)
    .select()
  if (error) throw error
  return data[0]
}

export async function deleteEmpleado(id) {
  const { data, error } = await supabase
    .from('empleados')
    .delete()
    .eq('id_empleado', id)
  if (error) throw error
  return data
}

/* -------------------- TIPOS INGRESOS -------------------- */
export async function getTiposIngresos() {
  const { data, error } = await supabase
    .from('tipos_ingresos')
    .select('*')
  if (error) throw error
  return data
}

export async function createTipoIngreso({ nombre, depende_salario, estado }) {
  const { data, error } = await supabase
    .from('tipos_ingresos')
    .insert([{ nombre, depende_salario, estado }])
    .select('*') 
  if (error) throw error
  return data[0]
}

export async function updateTipoIngreso(id, { nombre, depende_salario, estado }) {
  const { data, error } = await supabase
    .from('tipos_ingresos')
    .update({ nombre, depende_salario, estado })
    .eq('id_ingreso', id)
    .select()
  if (error) throw error
  return data[0]
}

export async function deleteTipoIngreso(id) {
  const { data, error } = await supabase
    .from('tipos_ingresos')
    .delete()
    .eq('id_ingreso', id)
  if (error) throw error
  return data
}

/* -------------------- TIPOS DEDUCCIONES -------------------- */
export async function getTiposDeducciones() {
  const { data, error } = await supabase
    .from('tipos_deducciones')
    .select('*')
  if (error) throw error
  return data
}

export async function createTipoDeduccion({ nombre, depende_salario, estado }) {
  const { data, error } = await supabase
    .from('tipos_deducciones')
    .insert([{ nombre, depende_salario, estado }])
    .select('*') 
  if (error) throw error
  return data[0]
}

export async function updateTipoDeduccion(id, { nombre, depende_salario, estado }) {
  const { data, error } = await supabase
    .from('tipos_deducciones')
    .update({ nombre, depende_salario, estado })
    .eq('id_deduccion', id)
    .select()
  if (error) throw error
  return data[0]
}

export async function deleteTipoDeduccion(id) {
  const { data, error } = await supabase
    .from('tipos_deducciones')
    .delete()
    .eq('id_deduccion', id)
  if (error) throw error
  return data
}

/* -------------------- TRANSACCIONES -------------------- */
export async function getTransacciones() {
  const { data, error } = await supabase
    .from('transacciones')
    .select('*')
  if (error) throw error
  return data
}

export async function createTransaccion({ id_empleado, id_ingreso_deduccion, tipo, fecha, monto, estado }) {
  const { data, error } = await supabase
    .from('transacciones')
    .insert([{ id_empleado, id_ingreso_deduccion, tipo, fecha, monto, estado }])
    .select()
  if (error) throw error
  return data[0]
}

export async function updateTransaccion(id, { id_empleado, id_ingreso_deduccion, tipo, fecha, monto, estado }) {
  const { data, error } = await supabase
    .from('transacciones')
    .update({ id_empleado, id_ingreso_deduccion, tipo, fecha, monto, estado })
    .eq('id_transaccion', id)
    .select()
  if (error) throw error
  return data[0]
}

export async function deleteTransaccion(id) {
  const { data, error } = await supabase
    .from('transacciones')
    .delete()
    .eq('id_transaccion', id)
  if (error) throw error
  return data
}
